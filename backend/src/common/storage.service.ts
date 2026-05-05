import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient: Minio.Client;
  private readonly logger = new Logger(StorageService.name);
  private bucketName: string;
  private ready = false;

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    const endpoint = this.config.getOrThrow<string>('MINIO_ENDPOINT');
    const port = parseInt(this.config.getOrThrow<string>('MINIO_PORT'), 10);
    const accessKey = this.config.getOrThrow<string>('MINIO_ACCESS_KEY');
    const secretKey = this.config.getOrThrow<string>('MINIO_SECRET_KEY');
    const useSSL = this.config.get<string>('MINIO_USE_SSL', 'false') === 'true';
    this.bucketName = this.config.get<string>('MINIO_BUCKET', 'bridgedoc-documents');

    this.minioClient = new Minio.Client({
      endPoint: endpoint,
      port,
      useSSL,
      accessKey,
      secretKey,
    });

    this.logger.log(`MinIO configured: ${endpoint}:${port}, bucket: ${this.bucketName}`);
    await this.ensureBucketWithRetry(3);
  }

  private async ensureBucketWithRetry(retries: number) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const exists = await this.minioClient.bucketExists(this.bucketName);
        if (!exists) {
          await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
          this.logger.log(`Bucket '${this.bucketName}' created.`);
        } else {
          this.logger.log(`Bucket '${this.bucketName}' verified.`);
        }
        this.ready = true;
        return;
      } catch (err) {
        this.logger.warn(`MinIO connection attempt ${attempt}/${retries} failed: ${err.message}`);
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, 2000 * attempt));
        }
      }
    }
    this.logger.error(`Failed to connect to MinIO after ${retries} attempts. Storage will be unavailable.`);
  }

  async uploadFile(fileName: string, buffer: Buffer, mimeType: string): Promise<string> {
    if (!this.ready) {
      throw new Error('Storage service is not available. MinIO connection failed.');
    }

    const sanitizedName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${Date.now()}-${sanitizedName}`;

    try {
      await this.minioClient.putObject(this.bucketName, filePath, buffer, buffer.length, {
        'Content-Type': mimeType,
      });
      this.logger.log(`File uploaded: ${filePath} (${buffer.length} bytes)`);
      return filePath;
    } catch (err) {
      this.logger.error(`Upload failed for ${filePath}: ${err.message}`, err.stack);
      throw new Error(`Falha ao salvar arquivo no storage: ${err.message}`);
    }
  }

  async getFileUrl(filePath: string): Promise<string> {
    if (!this.ready) {
      throw new Error('Storage service is not available.');
    }

    try {
      return await this.minioClient.presignedGetObject(this.bucketName, filePath, 24 * 60 * 60);
    } catch (err) {
      this.logger.error(`Failed to generate URL for ${filePath}: ${err.message}`);
      throw new Error(`Falha ao gerar URL do arquivo: ${err.message}`);
    }
  }

  async downloadFileBuffer(filePath: string): Promise<Buffer> {
    if (!this.ready) {
      throw new Error('Storage service is not available.');
    }

    try {
      const stream = await this.minioClient.getObject(this.bucketName, filePath);
      const chunks: Buffer[] = [];
      return new Promise((resolve, reject) => {
        stream.on('data', (chunk: Buffer) => chunks.push(chunk));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', reject);
      });
    } catch (err) {
      this.logger.error(`Failed to download ${filePath}: ${err.message}`);
      throw new Error(`Falha ao baixar arquivo do storage: ${err.message}`);
    }
  }

  async isHealthy(): Promise<{ status: string; bucket: string; ready: boolean }> {
    try {
      const exists = await this.minioClient.bucketExists(this.bucketName);
      return { status: 'ok', bucket: this.bucketName, ready: this.ready && exists };
    } catch {
      return { status: 'error', bucket: this.bucketName, ready: false };
    }
  }
}

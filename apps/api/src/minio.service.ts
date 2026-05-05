import { Injectable, OnModuleInit } from '@nestjs/common';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private minioClient: Minio.Client;
  private readonly bucketName = 'bridgedoc-legal';

  async onModuleInit() {
    this.minioClient = new Minio.Client({
      endPoint: 'localhost',
      port: 9000,
      useSSL: false,
      accessKey: 'minio_admin',
      secretKey: 'minio_password',
    });

    const exists = await this.minioClient.bucketExists(this.bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(this.bucketName);
    }
  }

  async uploadFile(fileName: string, buffer: Buffer, mimeType: string) {
    const metaData = { 'Content-Type': mimeType };
    await this.minioClient.putObject(this.bucketName, fileName, buffer, buffer.length, metaData);
    return `${this.bucketName}/${fileName}`;
  }

  async getPresignedUrl(objectName: string) {
    return this.minioClient.presignedUrl('GET', this.bucketName, objectName, 24 * 60 * 60);
  }
}

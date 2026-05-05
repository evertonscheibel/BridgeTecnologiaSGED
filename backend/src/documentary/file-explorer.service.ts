import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../common/storage.service';

const pdfParse = require('pdf-parse');

export interface FileInfo {
  name: string;
  path: string;       // relative to root
  isDirectory: boolean;
  size: number;
  modifiedAt: string;
  extension: string;
  mimeType: string;
}

export interface DirectoryTree {
  name: string;
  path: string;
  children: DirectoryTree[];
}

@Injectable()
export class FileExplorerService {
  private readonly logger = new Logger(FileExplorerService.name);
  private rootPath: string;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private storage: StorageService,
  ) {
    this.rootPath = this.config.get<string>('DOCS_ROOT_PATH') || path.join(process.cwd(), 'documents');
    
    // Ensure root directory exists
    if (!fs.existsSync(this.rootPath)) {
      fs.mkdirSync(this.rootPath, { recursive: true });
      this.logger.log(`Documents root created: ${this.rootPath}`);
    }
    this.logger.log(`File explorer root: ${path.resolve(this.rootPath)}`);
  }

  /**
   * Validates and resolves a relative path to prevent path traversal attacks
   */
  private resolveSafePath(relativePath: string): string {
    const resolved = path.resolve(this.rootPath, relativePath || '');
    const normalizedRoot = path.resolve(this.rootPath);

    if (!resolved.startsWith(normalizedRoot)) {
      throw new BadRequestException('Acesso negado: caminho fora do diretório permitido.');
    }
    return resolved;
  }

  /**
   * Get the MIME type based on extension
   */
  private getMimeType(ext: string): string {
    const mimeMap: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.txt': 'text/plain',
      '.csv': 'text/csv',
    };
    return mimeMap[ext.toLowerCase()] || 'application/octet-stream';
  }

  /**
   * List files and directories at a given path
   */
  async listFiles(relativePath: string = ''): Promise<FileInfo[]> {
    const dirPath = this.resolveSafePath(relativePath);

    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
      throw new BadRequestException('Diretório não encontrado.');
    }

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const files: FileInfo[] = [];

    for (const entry of entries) {
      // Skip hidden files/folders
      if (entry.name.startsWith('.')) continue;

      const fullPath = path.join(dirPath, entry.name);
      const relPath = path.relative(this.rootPath, fullPath).replace(/\\/g, '/');

      try {
        const stat = fs.statSync(fullPath);
        const ext = path.extname(entry.name);

        files.push({
          name: entry.name,
          path: relPath,
          isDirectory: entry.isDirectory(),
          size: entry.isDirectory() ? 0 : stat.size,
          modifiedAt: stat.mtime.toISOString(),
          extension: ext,
          mimeType: entry.isDirectory() ? 'directory' : this.getMimeType(ext),
        });
      } catch {
        // Skip files we can't read
      }
    }

    // Sort: directories first, then by name
    files.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name, 'pt-BR');
    });

    return files;
  }

  /**
   * Get directory tree structure for navigation sidebar
   */
  async getDirectoryTree(relativePath: string = '', depth: number = 3): Promise<DirectoryTree> {
    const dirPath = this.resolveSafePath(relativePath);
    const dirName = relativePath ? path.basename(dirPath) : 'Documentos';
    const relPath = path.relative(this.rootPath, dirPath).replace(/\\/g, '/');

    const tree: DirectoryTree = {
      name: dirName,
      path: relPath || '',
      children: [],
    };

    if (depth <= 0) return tree;

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          const childRelPath = relPath ? `${relPath}/${entry.name}` : entry.name;
          tree.children.push(await this.getDirectoryTree(childRelPath, depth - 1));
        }
      }
      tree.children.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } catch {
      // Permission errors, etc.
    }

    return tree;
  }

  /**
   * Get file buffer for download/preview
   */
  async getFileBuffer(relativePath: string): Promise<{ buffer: Buffer; fileName: string; mimeType: string }> {
    if (relativePath.startsWith('db-file://')) {
      const docId = relativePath.replace('db-file://', '');
      const doc = await this.prisma.document.findUnique({
        where: { id: docId },
        include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
      });

      if (!doc || !doc.versions[0]) {
        throw new BadRequestException('Documento do banco não encontrado.');
      }

      const buffer = await this.storage.downloadFileBuffer(doc.versions[0].filePath);
      return {
        buffer,
        fileName: `${doc.title}.pdf`,
        mimeType: doc.versions[0].mimeType || 'application/pdf',
      };
    }

    const filePath = this.resolveSafePath(relativePath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      throw new BadRequestException('Arquivo não encontrado.');
    }

    const buffer = fs.readFileSync(filePath);
    const ext = path.extname(filePath);

    return {
      buffer,
      fileName: path.basename(filePath),
      mimeType: this.getMimeType(ext),
    };
  }

  /**
   * Upload a file to a directory
   */
  async uploadFile(
    file: { buffer: Buffer; originalname: string },
    relativePath: string = '',
  ): Promise<FileInfo> {
    const dirPath = this.resolveSafePath(relativePath);

    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    // Handle name collision
    let fileName = file.originalname;
    let destPath = path.join(dirPath, fileName);

    if (fs.existsSync(destPath)) {
      const parsed = path.parse(fileName);
      fileName = `${parsed.name}_${Date.now()}${parsed.ext}`;
      destPath = path.join(dirPath, fileName);
    }

    fs.writeFileSync(destPath, file.buffer);

    const stat = fs.statSync(destPath);
    const ext = path.extname(fileName);
    const relPath = path.relative(this.rootPath, destPath).replace(/\\/g, '/');

    this.logger.log(`File uploaded: ${relPath}`);

    return {
      name: fileName,
      path: relPath,
      isDirectory: false,
      size: stat.size,
      modifiedAt: stat.mtime.toISOString(),
      extension: ext,
      mimeType: this.getMimeType(ext),
    };
  }

  /**
   * Search files by keyword in name and PDF content
   */
  async searchFiles(keyword: string, relativePath: string = ''): Promise<(FileInfo & { matchSource: string; snippet?: string })[]> {
    if (!keyword || keyword.trim().length < 2) return [];

    const query = keyword.trim().toLowerCase();
    const results: (FileInfo & { matchSource: string; snippet?: string })[] = [];
    const dirPath = this.resolveSafePath(relativePath);

    await this.searchRecursive(dirPath, query, results, 0, 200);

    return results;
  }

  private async searchRecursive(
    dirPath: string,
    query: string,
    results: (FileInfo & { matchSource: string; snippet?: string })[],
    depth: number,
    maxResults: number,
  ) {
    if (depth > 5 || results.length >= maxResults) return;

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        if (results.length >= maxResults) break;
        if (entry.name.startsWith('.')) continue;

        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          await this.searchRecursive(fullPath, query, results, depth + 1, maxResults);
        } else {
          const stat = fs.statSync(fullPath);
          const ext = path.extname(entry.name);
          const relPath = path.relative(this.rootPath, fullPath).replace(/\\/g, '/');

          const fileInfo: FileInfo = {
            name: entry.name,
            path: relPath,
            isDirectory: false,
            size: stat.size,
            modifiedAt: stat.mtime.toISOString(),
            extension: ext,
            mimeType: this.getMimeType(ext),
          };

          // Match by name
          if (entry.name.toLowerCase().includes(query)) {
            results.push({ ...fileInfo, matchSource: 'nome' });
            continue;
          }

          // Match by PDF content
          if (ext.toLowerCase() === '.pdf') {
            try {
              const buffer = fs.readFileSync(fullPath);
              const pdfData = await pdfParse(buffer);
              const text = (pdfData.text || '').toLowerCase();

              if (text.includes(query)) {
                const idx = text.indexOf(query);
                const start = Math.max(0, idx - 60);
                const end = Math.min(text.length, idx + query.length + 60);
                const snippet = (start > 0 ? '...' : '') +
                  pdfData.text.substring(start, end).trim() +
                  (end < text.length ? '...' : '');

                results.push({ ...fileInfo, matchSource: 'conteúdo', snippet });
              }
            } catch {
              // Can't parse PDF, skip content search
            }
          }
        }
      }
    } catch {
      // Can't read directory
    }
  }

  /**
   * Get multiple file buffers for email attachments
   */
  async getMultipleFiles(paths: string[]): Promise<{ buffer: Buffer; fileName: string; mimeType: string }[]> {
    const files: { buffer: Buffer; fileName: string; mimeType: string }[] = [];
    for (const p of paths) {
      try {
        files.push(await this.getFileBuffer(p));
      } catch {
        this.logger.warn(`Could not read file: ${p}`);
      }
    }
    return files;
  }
}

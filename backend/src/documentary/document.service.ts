import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../common/storage.service';
import { AuditService } from '../common/audit.service';
import * as crypto from 'crypto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');

// Sensitivity access map: which roles can see which sensitivity levels
const SENSITIVITY_ACCESS: Record<string, number> = {
  'Admin': 4,
  'RH': 3,
  'SESMT': 3,
  'Ambulatório': 3,
  'Jurídico': 4,
  'Gestor': 2,
};

@Injectable()
export class DocumentService {
  private readonly logger = new Logger(DocumentService.name);

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private audit: AuditService,
  ) {}

  async uploadDocument(data: {
    employeeId: string;
    documentTypeId: string;
    title: string;
    createdBy: string;
    file: { buffer: Buffer; originalname: string; mimetype: string };
  }) {
    const fileHash = crypto.createHash('sha256').update(data.file.buffer).digest('hex');
    const filePath = await this.storage.uploadFile(data.file.originalname, data.file.buffer, data.file.mimetype);

    const document = await this.prisma.document.create({
      data: {
        employeeId: data.employeeId,
        documentTypeId: data.documentTypeId,
        title: data.title,
        createdBy: data.createdBy,
        versions: {
          create: {
            versionNumber: 1,
            filePath,
            fileHash,
            mimeType: data.file.mimetype,
          },
        },
      },
      include: { versions: true, documentType: true },
    });

    await this.audit.log({
      userId: data.createdBy,
      action: 'UPLOAD_DOCUMENT',
      entityType: 'Document',
      entityId: document.id,
      metadataJson: { title: data.title, hash: fileHash },
    });

    return document;
  }

  async uploadNewVersion(documentId: string, file: { buffer: Buffer; originalname: string; mimetype: string }, userId: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });
    if (!doc) throw new NotFoundException('Documento não encontrado');

    const nextVersion = (doc.versions[0]?.versionNumber || 0) + 1;
    const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
    const filePath = await this.storage.uploadFile(file.originalname, file.buffer, file.mimetype);

    const version = await this.prisma.documentVersion.create({
      data: {
        documentId,
        versionNumber: nextVersion,
        filePath,
        fileHash,
        mimeType: file.mimetype,
      },
    });

    // Reset status to PENDING for new version
    await this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'PENDING' },
    });

    await this.audit.log({
      userId,
      action: 'UPLOAD_NEW_VERSION',
      entityType: 'DocumentVersion',
      entityId: version.id,
      metadataJson: { documentId, version: nextVersion, hash: fileHash },
    });

    return version;
  }

  async findFiltered(filters: {
    employeeName?: string;
    cpf?: string;
    registration?: string;
    documentTypeId?: string;
    status?: string;
  }, user?: { role?: string }) {
    const maxSensitivity = user?.role ? (SENSITIVITY_ACCESS[user.role] ?? 1) : 1;

    return this.prisma.document.findMany({
      where: {
        documentTypeId: filters.documentTypeId,
        status: filters.status,
        documentType: {
          sensitivityLevel: { lte: maxSensitivity },
        },
        employee: {
          fullName: filters.employeeName ? { contains: filters.employeeName, mode: 'insensitive' } : undefined,
          cpf: filters.cpf,
          registration: filters.registration,
        },
      },
      include: {
        employee: true,
        documentType: true,
        versions: { orderBy: { versionNumber: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVersionUrl(versionId: string) {
    const version = await this.prisma.documentVersion.findUnique({ where: { id: versionId } });
    if (!version) throw new NotFoundException('Versão não encontrada');
    return this.storage.getFileUrl(version.filePath);
  }

  async searchDocuments(keyword: string, user?: { role?: string }) {
    if (!keyword || keyword.trim().length < 2) {
      return [];
    }

    const query = keyword.trim();
    const maxSensitivity = user?.role ? (SENSITIVITY_ACCESS[user.role] ?? 1) : 1;

    // Step 1: Search in metadata (title, employee name, document type name)
    const metadataResults = await this.prisma.document.findMany({
      where: {
        documentType: {
          sensitivityLevel: { lte: maxSensitivity },
        },
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { employee: { fullName: { contains: query, mode: 'insensitive' } } },
          { documentType: { name: { contains: query, mode: 'insensitive' } } },
          { documentType: { category: { contains: query, mode: 'insensitive' } } },
        ],
      },
      include: {
        employee: true,
        documentType: true,
        versions: { orderBy: { versionNumber: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Determine match source for metadata results
    const results = metadataResults.map((doc) => {
      const matchSources: string[] = [];
      if (doc.title.toLowerCase().includes(query.toLowerCase())) {
        matchSources.push('título');
      }
      if (doc.employee?.fullName?.toLowerCase().includes(query.toLowerCase())) {
        matchSources.push('colaborador');
      }
      if (doc.documentType?.name?.toLowerCase().includes(query.toLowerCase())) {
        matchSources.push('tipo');
      }
      if (doc.documentType?.category?.toLowerCase().includes(query.toLowerCase())) {
        matchSources.push('categoria');
      }
      return { ...doc, matchSources, contentSnippet: null };
    });

    const metadataIds = new Set(results.map((r) => r.id));

    // Step 2: Search in PDF content for documents not already matched
    // Limit content search to recent documents for performance
    const allDocs = await this.prisma.document.findMany({
      where: {
        id: { notIn: Array.from(metadataIds) },
        documentType: {
          sensitivityLevel: { lte: maxSensitivity },
        },
      },
      include: {
        employee: true,
        documentType: true,
        versions: { orderBy: { versionNumber: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: 100, // Limit for performance
    });

    const contentSearchPromises = allDocs
      .filter((doc) => doc.versions[0]?.mimeType === 'application/pdf')
      .map(async (doc) => {
        try {
          const version = doc.versions[0];
          const buffer = await this.storage.downloadFileBuffer(version.filePath);
          const pdfData = await pdfParse(buffer);
          const text = pdfData.text || '';

          if (text.toLowerCase().includes(query.toLowerCase())) {
            // Extract a snippet around the keyword
            const lowerText = text.toLowerCase();
            const idx = lowerText.indexOf(query.toLowerCase());
            const start = Math.max(0, idx - 60);
            const end = Math.min(text.length, idx + query.length + 60);
            const snippet = (start > 0 ? '...' : '') + text.substring(start, end).trim() + (end < text.length ? '...' : '');

            return {
              ...doc,
              matchSources: ['conteúdo'],
              contentSnippet: snippet,
            };
          }
          return null;
        } catch (err) {
          this.logger.warn(`Failed to search content of document ${doc.id}: ${err.message}`);
          return null;
        }
      });

    const contentResults = (await Promise.allSettled(contentSearchPromises))
      .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value);

    return [...results, ...contentResults];
  }
}

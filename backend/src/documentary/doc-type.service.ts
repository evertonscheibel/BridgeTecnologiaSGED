import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../common/audit.service';

@Injectable()
export class DocumentTypeService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(data: { name: string; category?: string; sensitivityLevel?: number; signatureLevel?: number; retentionYears?: number }) {
    const docType = await this.prisma.documentType.create({ data });
    await this.audit.log({
      action: 'CREATE_DOC_TYPE',
      entityType: 'DocumentType',
      entityId: docType.id,
      metadataJson: data,
    });
    return docType;
  }

  async findAll() {
    return this.prisma.documentType.findMany({ where: { active: true } });
  }

  async findOne(id: string) {
    const docType = await this.prisma.documentType.findUnique({ where: { id } });
    if (!docType) throw new NotFoundException('Tipo de documento não encontrado');
    return docType;
  }

  async update(id: string, data: any) {
    const docType = await this.prisma.documentType.update({ where: { id }, data });
    await this.audit.log({
      action: 'UPDATE_DOC_TYPE',
      entityType: 'DocumentType',
      entityId: id,
      metadataJson: data,
    });
    return docType;
  }
}

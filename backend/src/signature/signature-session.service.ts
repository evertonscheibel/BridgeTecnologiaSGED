import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../common/audit.service';

@Injectable()
export class SignatureSessionService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async createSession(data: { employeeId: string; documentVersionId: string; authMethod: string; deviceId?: string }) {
    // 1. Validate employee and version
    const employee = await this.prisma.employee.findUnique({ where: { id: data.employeeId } });
    if (!employee) throw new NotFoundException('Colaborador não encontrado');

    const version = await this.prisma.documentVersion.findUnique({ 
      where: { id: data.documentVersionId },
      include: { document: true }
    });
    if (!version) throw new NotFoundException('Versão do documento não encontrada');
    if (version.document.status === 'SIGNED') throw new BadRequestException('Documento já está assinado');

    // 2. Create session
    const session = await this.prisma.signatureSession.create({
      data: {
        employeeId: data.employeeId,
        documentVersionId: data.documentVersionId,
        authMethod: data.authMethod,
        deviceId: data.deviceId,
        status: 'STARTED',
      },
    });

    await this.audit.log({
      action: 'CREATE_SIGNATURE_SESSION',
      entityType: 'SignatureSession',
      entityId: session.id,
      metadataJson: { employeeId: data.employeeId, docId: version.documentId },
    });

    return session;
  }

  async findActiveSession(id: string) {
    const session = await this.prisma.signatureSession.findUnique({
      where: { id },
      include: { employee: true, documentVersion: { include: { document: true } } },
    });
    if (!session || session.status !== 'STARTED') throw new NotFoundException('Sessão ativa não encontrada');
    return session;
  }
}

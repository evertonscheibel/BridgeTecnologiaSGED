import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { AuditService } from './audit.service';
import * as crypto from 'crypto';

@Injectable()
export class SignatureService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async signDocument(documentId: string, signerId: string, biometricScore: number) {
    // 1. Fetch document
    const doc = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) throw new Error('Document not found');

    // 2. Generate signature record
    // In a real scenario, we'd hash the file content from MinIO
    const docHash = crypto.createHash('sha256').update(doc.bucketPath).digest('hex');

    const signature = await this.prisma.signature.create({
      data: {
        documentId,
        signerId,
        hash: docHash,
        authScore: biometricScore,
      },
    });

    // 3. Update document status
    await this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'SIGNED' },
    });

    // 4. Log to audit trail
    await this.audit.log(signerId, 'SIGN', 'Document', documentId, { status: 'PENDING' }, { status: 'SIGNED' });

    return signature;
  }
}

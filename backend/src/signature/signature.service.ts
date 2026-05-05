import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../common/audit.service';
import { SignatureSessionService } from './signature-session.service';
import { StorageService } from '../common/storage.service';
import * as crypto from 'crypto';

@Injectable()
export class SignatureService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private sessionService: SignatureSessionService,
    private storage: StorageService,
  ) {}

  async confirmSignature(sessionId: string, pin: string) {
    const session = await this.sessionService.findActiveSession(sessionId);

    // 1. PIN Validation
    if (session.employee.pin !== pin) {
      throw new BadRequestException('PIN incorreto');
    }

    const evidence = {
      sessionId: session.id,
      employee: { 
        id: session.employee.id,
        name: session.employee.fullName, 
        cpf: session.employee.cpf,
        registration: session.employee.registration
      },
      document: { 
        id: session.documentVersion.document.id,
        title: session.documentVersion.document.title, 
        hash: session.documentVersion.fileHash 
      },
      authMethod: session.authMethod,
      timestamp: new Date().toISOString(),
      integrityHash: '', // To be filled after stringify
    };
    
    const evidenceJson = JSON.stringify(evidence);
    const signedHash = crypto.createHash('sha256').update(evidenceJson).digest('hex');
    evidence.integrityHash = signedHash;

    // 3. Upload Evidence Bundle to Storage
    const evidenceFileName = `evidence_${session.id}_${Date.now()}.json`;
    const evidencePath = await this.storage.uploadFile(
      evidenceFileName, 
      Buffer.from(JSON.stringify(evidence)), 
      'application/json'
    );

    // 4. Persist Signature
    const signature = await this.prisma.signature.create({
      data: {
        signatureSessionId: session.id,
        signatureType: 'ELECTRONIC',
        signedHash: signedHash,
        signedFilePath: session.documentVersion.filePath,
        evidenceBundleUrl: evidencePath,
        proofBundlePath: evidencePath, // Duplicate for compatibility
      },
    });

    // 4. Update session and document
    await this.prisma.signatureSession.update({
      where: { id: session.id },
      data: { status: 'CONFIRMED', confirmedAt: new Date() },
    });

    await this.prisma.document.update({
      where: { id: session.documentVersion.documentId },
      data: { status: 'SIGNED' },
    });

    await this.prisma.documentVersion.update({
      where: { id: session.documentVersionId },
      data: { isSigned: true },
    });

    // 5. Audit Log
    await this.audit.log({
      action: 'CONFIRM_SIGNATURE',
      entityType: 'Signature',
      entityId: signature.id,
      metadataJson: { evidence },
    });

    return { signature, evidence };
  }
}

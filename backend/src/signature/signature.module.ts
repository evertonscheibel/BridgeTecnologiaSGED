import { Module } from '@nestjs/common';
import { SignatureSessionService } from './signature-session.service';
import { SignatureService } from './signature.service';
import { SignatureController } from './signature.controller';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../common/audit.service';

import { StorageService } from '../common/storage.service';

@Module({
  providers: [
    SignatureSessionService,
    SignatureService,
    PrismaService,
    AuditService,
    StorageService,
  ],
  controllers: [SignatureController],
  exports: [SignatureService],
})
export class SignatureModule {}

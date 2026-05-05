import { Module } from '@nestjs/common';
import { DocumentTypeController } from './doc-type.controller';
import { DocumentController } from './document.controller';
import { FileExplorerController } from './file-explorer.controller';
import { DocumentTypeService } from './doc-type.service';
import { DocumentService } from './document.service';
import { FileExplorerService } from './file-explorer.service';
import { StorageService } from '../common/storage.service';
import { AuditService } from '../common/audit.service';
import { EmailService } from '../common/email.service';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [
    DocumentTypeService,
    DocumentService,
    FileExplorerService,
    StorageService,
    AuditService,
    EmailService,
    PrismaService,
  ],
  controllers: [DocumentTypeController, DocumentController, FileExplorerController],
  exports: [DocumentService, DocumentTypeService, FileExplorerService, EmailService],
})
export class DocumentaryModule {}


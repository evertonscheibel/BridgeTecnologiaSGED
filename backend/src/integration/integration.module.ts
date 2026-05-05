import { Module } from '@nestjs/common';
import { DocumentaryModule } from '../documentary/documentary.module';
import { SignatureModule } from '../signature/signature.module';
import { FileScannerService } from './file-scanner.service';
import { PdfSignerService } from './pdf-signer.service';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [DocumentaryModule, SignatureModule],
  providers: [FileScannerService, PdfSignerService, PrismaService],
})
export class IntegrationModule {}

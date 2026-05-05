import { Injectable, Logger } from '@nestjs/common';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as fs from 'fs';
import * as path from 'path';
import { DocumentService } from '../documentary/document.service';
import { SignatureService } from '../signature/signature.service';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PdfSignerService {
  private readonly logger = new Logger(PdfSignerService.name);

  constructor(
    private prisma: PrismaService,
    private docService: DocumentService,
    private signatureService: SignatureService,
  ) {}

  async processFile(filePath: string, outputDir: string) {
    const fileName = path.basename(filePath);
    
    // Naming convention: [CPF]_rest_of_name.pdf (CPF as 11 digits)
    const cpfMatch = fileName.match(/^(\d{11})_/);
    if (!cpfMatch) {
      this.logger.warn(`File ${fileName} does not follow naming convention [CPF]_filename.pdf. Skipping.`);
      return;
    }

    const rawCpf = cpfMatch[1];
    // Format to matches database (XXX.XXX.XXX-XX)
    const formattedCpf = `${rawCpf.slice(0, 3)}.${rawCpf.slice(3, 6)}.${rawCpf.slice(6, 9)}-${rawCpf.slice(9, 11)}`;
    
    const employee = await this.prisma.employee.findUnique({ where: { cpf: formattedCpf } });
    
    if (!employee) {
      this.logger.error(`Employee with CPF ${formattedCpf} (from ${rawCpf}) not found for file ${fileName}`);
      return;
    }

    this.logger.log(`Signing document for: ${employee.fullName} (${employee.cpf})`);

    const existingPdfBytes = fs.readFileSync(filePath);
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width, height } = firstPage.getSize();

    // Premium Visual Stamp Design
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const stampDate = new Date().toLocaleString('pt-BR');
    
    const margin = 30;
    const stampWidth = 350;
    const stampHeight = 70;
    const stampX = width - stampWidth - margin;
    const stampY = height - stampHeight - margin;

    // Stamp Background
    firstPage.drawRectangle({
      x: stampX,
      y: stampY,
      width: stampWidth,
      height: stampHeight,
      borderColor: rgb(0, 0.2, 0.4),
      borderWidth: 1.5,
      color: rgb(0.98, 0.99, 1),
      opacity: 0.9,
    });

    // Decorative Left Bar
    firstPage.drawRectangle({
      x: stampX,
      y: stampY,
      width: 5,
      height: stampHeight,
      color: rgb(0, 0.4, 0.8),
    });

    // Stamp Header
    firstPage.drawText('DOCUMENTO ASSINADO DIGITALMENTE', {
      x: stampX + 15,
      y: stampY + stampHeight - 15,
      size: 8,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });

    // Employee Name
    firstPage.drawText(employee.fullName.toUpperCase(), {
      x: stampX + 15,
      y: stampY + stampHeight - 32,
      size: 11,
      font,
      color: rgb(0, 0.2, 0.5),
    });

    // Details (CPF and Date)
    const detailsFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    firstPage.drawText(`CPF: ${employee.cpf}  |  EMISSÃO: ${stampDate}`, {
      x: stampX + 15,
      y: stampY + 12,
      size: 9,
      font: detailsFont,
      color: rgb(0.4, 0.4, 0.4),
    });

    const pdfBytes = await pdfDoc.save();
    const outputFilePath = path.join(outputDir, `${path.parse(fileName).name}_signed.pdf`);
    fs.writeFileSync(outputFilePath, pdfBytes);

    this.logger.log(`Signed file saved to: ${outputFilePath}`);

    // Register in the system
    const docType = await this.prisma.documentType.findFirst({ where: { name: 'INTEGRACAO' } }) 
      || await this.prisma.documentType.findFirst();

    if (docType) {
      await this.docService.uploadDocument({
        employeeId: employee.id,
        documentTypeId: docType.id,
        title: `Integracao: ${fileName}`,
        createdBy: 'SYSTEM',
        file: {
          buffer: Buffer.from(pdfBytes),
          originalname: path.basename(outputFilePath),
          mimetype: 'application/pdf',
        },
      });
      this.logger.log(`Document registered in BridgeDoc: ${fileName}`);
    }

    return true; // Success
  }
}

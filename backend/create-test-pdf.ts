import { PDFDocument, rgb } from 'pdf-lib';
import * as fs from 'fs';
import * as path from 'path';

async function createTestPdf() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  page.drawText('Documento de Teste para Integracao BridgeDoc', {
    x: 50,
    y: 350,
    size: 20,
    color: rgb(0, 0, 0),
  });
  page.drawText('Este documento sera assinado automaticamente pelo scanner.', {
    x: 50,
    y: 320,
    size: 12,
  });

  const pdfBytes = await pdfDoc.save();
  const inputDir = path.resolve(__dirname, 'integration/input');
  if (!fs.existsSync(inputDir)) fs.mkdirSync(inputDir, { recursive: true });
  
  // Mariana Ferreira Costa: CPF 444.555.666-77 -> Filename 44455566677_contrato_trabalho.pdf
  const filePath = path.join(inputDir, '44455566677_contrato_trabalho.pdf');
  fs.writeFileSync(filePath, pdfBytes);
  console.log(`Test PDF created at: ${filePath}`);
}

createTestPdf().catch(console.error);

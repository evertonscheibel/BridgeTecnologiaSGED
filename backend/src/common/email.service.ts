import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const port = parseInt(this.config.get<string>('SMTP_PORT') || '587', 10);
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log(`SMTP configured: ${host}:${port} (${user})`);
    } else {
      this.logger.warn('SMTP not configured. Email sending will be unavailable. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env');
    }
  }

  async sendDocuments(data: {
    to: string;
    subject: string;
    message: string;
    attachments: { buffer: Buffer; fileName: string; mimeType: string }[];
  }) {
    if (!this.transporter) {
      throw new Error('Serviço de e-mail não configurado. Verifique as variáveis SMTP no arquivo .env');
    }

    const from = this.config.get<string>('SMTP_FROM') || this.config.get<string>('SMTP_USER');

    const mailOptions: nodemailer.SendMailOptions = {
      from,
      to: data.to,
      subject: data.subject,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e1b4b, #312e81); padding: 24px 32px; border-radius: 12px 12px 0 0;">
            <h2 style="color: white; margin:0; font-size: 18px;">🛡️ BridgeDoc Legal</h2>
            <p style="color: #c7d2fe; margin: 4px 0 0; font-size: 13px;">Sistema de Gestão Eletrônica de Documentos</p>
          </div>
          <div style="background: #f8fafc; padding: 24px 32px; border: 1px solid #e2e8f0; border-top: none;">
            <p style="color: #334155; font-size: 14px; line-height: 1.6; white-space: pre-line;">${data.message}</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="color: #64748b; font-size: 12px;">
              📎 <strong>${data.attachments.length}</strong> documento(s) em anexo
            </p>
          </div>
          <div style="background: #f1f5f9; padding: 16px 32px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
            <p style="color: #94a3b8; font-size: 11px; margin: 0; text-align: center;">
              Enviado via BridgeDoc SGED • Documento confidencial
            </p>
          </div>
        </div>
      `,
      attachments: data.attachments.map((att) => ({
        filename: att.fileName,
        content: att.buffer,
        contentType: att.mimeType,
      })),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent to ${data.to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      this.logger.error(`Email send failed: ${err.message}`);
      throw new Error(`Falha ao enviar e-mail: ${err.message}`);
    }
  }

  async isConfigured(): Promise<boolean> {
    return this.transporter !== null;
  }
}

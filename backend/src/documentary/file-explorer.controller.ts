import {
  Controller, Get, Post, Query, Res, Body, UseInterceptors,
  UploadedFile, UseGuards, Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { FileExplorerService } from './file-explorer.service';
import { EmailService } from '../common/email.service';
import { AuditService } from '../common/audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';

@Controller('files')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FileExplorerController {
  constructor(
    private readonly fileExplorer: FileExplorerService,
    private readonly emailService: EmailService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  listFiles(@Query('path') dirPath: string) {
    return this.fileExplorer.listFiles(dirPath || '');
  }

  @Get('tree')
  getTree(@Query('path') dirPath: string, @Query('depth') depth: string) {
    return this.fileExplorer.getDirectoryTree(dirPath || '', parseInt(depth || '3', 10));
  }

  @Get('search')
  searchFiles(@Query('q') keyword: string, @Query('path') dirPath: string) {
    return this.fileExplorer.searchFiles(keyword, dirPath || '');
  }

  @Get('download')
  async downloadFile(@Query('path') filePath: string, @Res() res: any) {
    const file = await this.fileExplorer.getFileBuffer(filePath);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`);
    res.setHeader('Content-Length', file.buffer.length);
    res.send(file.buffer);
  }

  @Get('preview')
  async previewFile(@Query('path') filePath: string, @Res() res: any) {
    const file = await this.fileExplorer.getFileBuffer(filePath);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.fileName)}"`);
    res.setHeader('Content-Length', file.buffer.length);
    res.send(file.buffer);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('path') dirPath: string,
    @Req() req: any,
  ) {
    const result = await this.fileExplorer.uploadFile(
      { buffer: file.buffer, originalname: file.originalname },
      dirPath || '',
    );

    await this.audit.log({
      userId: req.user?.userId,
      action: 'UPLOAD_FILE_TO_DIR',
      entityType: 'File',
      metadataJson: { path: result.path, name: result.name },
    });

    return result;
  }

  @Post('send-email')
  async sendEmail(
    @Body() body: { to: string; subject: string; message: string; filePaths: string[] },
    @Req() req: any,
  ) {
    const files = await this.fileExplorer.getMultipleFiles(body.filePaths);

    const result = await this.emailService.sendDocuments({
      to: body.to,
      subject: body.subject,
      message: body.message,
      attachments: files,
    });

    await this.audit.log({
      userId: req.user?.userId,
      action: 'SEND_DOCUMENTS_EMAIL',
      entityType: 'Email',
      metadataJson: {
        to: body.to,
        subject: body.subject,
        filesCount: files.length,
        files: body.filePaths,
      },
    });

    return result;
  }

  @Get('email-status')
  async emailStatus() {
    return { configured: await this.emailService.isConfigured() };
  }
}

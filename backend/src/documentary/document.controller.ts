import { Controller, Get, Post, Body, Query, UseInterceptors, UploadedFile, Param, UseGuards, Req, Put } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('documents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('upload')
  @Roles('Admin', 'RH', 'SESMT', 'Ambulatório')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { employeeId: string; documentTypeId: string; title: string },
    @Req() req: any,
  ) {
    return this.documentService.uploadDocument({
      ...body,
      createdBy: req.user.userId,
      file,
    });
  }

  @Post(':id/new-version')
  @Roles('Admin', 'RH', 'SESMT', 'Ambulatório')
  @UseInterceptors(FileInterceptor('file'))
  uploadNewVersion(
    @Param('id') documentId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    return this.documentService.uploadNewVersion(documentId, file, req.user.userId);
  }

  @Get('search')
  searchDocuments(@Query('q') keyword: string, @Req() req: any) {
    return this.documentService.searchDocuments(keyword, req.user);
  }

  @Get()
  findFiltered(@Query() query: any, @Req() req: any) {
    return this.documentService.findFiltered(query, req.user);
  }

  @Get('version/:id/url')
  async getUrl(@Param('id') id: string) {
    return { url: await this.documentService.getVersionUrl(id) };
  }
}

import { 
  Controller, Get, Post, Body, Param, UseInterceptors, UploadedFile, UseGuards, Request, Query 
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocService } from './doc.service';
import { JwtAuthGuard } from './jwt-auth.guard'; // I'll create this decorator-style guard below
import { DocType } from '@prisma/client';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocController {
  constructor(private readonly docService: DocService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @Request() req,
    @Body('employeeId') employeeId: string,
    @Body('title') title: string,
    @Body('type') type: DocType,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.docService.upload(req.user.userId, employeeId, title, type, file);
  }

  @Get()
  async findAll(@Query() query: any) {
    return this.docService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.docService.findOne(id);
  }
}

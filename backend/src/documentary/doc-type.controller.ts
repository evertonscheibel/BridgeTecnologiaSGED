import { Controller, Get, Post, Body, Param, Put, UseGuards } from '@nestjs/common';
import { DocumentTypeService } from './doc-type.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('document-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentTypeController {
  constructor(private readonly docTypeService: DocumentTypeService) {}

  @Post()
  @Roles('Admin')
  create(@Body() data: any) {
    return this.docTypeService.create(data);
  }

  @Get()
  findAll() {
    return this.docTypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.docTypeService.findOne(id);
  }

  @Put(':id')
  @Roles('Admin')
  update(@Param('id') id: string, @Body() data: any) {
    return this.docTypeService.update(id, data);
  }
}

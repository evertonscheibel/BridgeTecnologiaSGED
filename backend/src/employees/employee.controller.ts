import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @Roles('Admin', 'RH')
  create(@Body() data: any, @Req() req: any) {
    return this.employeeService.create(data, req.user.userId);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    return this.employeeService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeeService.findOne(id);
  }

  @Put(':id')
  @Roles('Admin', 'RH')
  update(@Param('id') id: string, @Body() data: any, @Req() req: any) {
    return this.employeeService.update(id, data, req.user.userId);
  }
}

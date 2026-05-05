import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../common/audit.service';

@Injectable()
export class EmployeeService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(data: {
    fullName: string;
    cpf: string;
    registration: string;
    departmentId: string;
    pin?: string;
  }, userId?: string) {
    const employee = await this.prisma.employee.create({ data });
    await this.audit.log({
      userId,
      action: 'CREATE_EMPLOYEE',
      entityType: 'Employee',
      entityId: employee.id,
      metadataJson: { name: data.fullName, cpf: data.cpf },
    });
    return employee;
  }

  async findAll(search?: string) {
    return this.prisma.employee.findMany({
      where: search ? {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { cpf: { contains: search } },
          { registration: { contains: search } },
        ],
      } : undefined,
      include: { department: true },
      orderBy: { fullName: 'asc' },
    });
  }

  async findOne(id: string) {
    const emp = await this.prisma.employee.findUnique({
      where: { id },
      include: { department: true },
    });
    if (!emp) throw new NotFoundException('Colaborador não encontrado');
    return emp;
  }

  async update(id: string, data: any, userId?: string) {
    const emp = await this.prisma.employee.update({ where: { id }, data });
    await this.audit.log({
      userId,
      action: 'UPDATE_EMPLOYEE',
      entityType: 'Employee',
      entityId: id,
      metadataJson: data,
    });
    return emp;
  }
}

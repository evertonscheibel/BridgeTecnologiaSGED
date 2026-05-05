import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpException, HttpStatus, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditService } from '../common/audit.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async findAll() {
    return this.userService.findAll();
  }

  @Get('profiles')
  async findAllProfiles() {
    return this.userService.findAllProfiles();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findById(id);
    if (!user) throw new HttpException('Usuário não encontrado', HttpStatus.NOT_FOUND);
    return user;
  }

  @Post()
  @Roles('Admin')
  async create(@Body() userData: any, @Req() req: any) {
    try {
      const user = await this.userService.create(userData);
      
      await this.audit.log({
        userId: req.user.userId,
        action: 'CREATE_USER',
        entityType: 'User',
        entityId: user.id,
        metadataJson: { name: user.name, email: user.email, profile: user.profile?.name }
      });

      return user;
    } catch (err: any) {
      if (err.code === 'P2002') {
        throw new HttpException('Este e-mail já está em uso', HttpStatus.CONFLICT);
      }
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @Roles('Admin')
  async update(@Param('id') id: string, @Body() userData: any, @Req() req: any) {
    try {
      const user = await this.userService.update(id, userData);

      await this.audit.log({
        userId: req.user.userId,
        action: 'UPDATE_USER',
        entityType: 'User',
        entityId: user.id,
        metadataJson: { name: user.name, email: user.email, active: user.active }
      });

      return user;
    } catch (err: any) {
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @Roles('Admin')
  async delete(@Param('id') id: string, @Req() req: any) {
    try {
      // Check if user is deleting themselves
      if (id === req.user.userId) {
        throw new HttpException('Você não pode excluir seu próprio usuário', HttpStatus.BAD_REQUEST);
      }
      
      const result = await this.userService.delete(id);

      await this.audit.log({
        userId: req.user.userId,
        action: 'DELETE_USER',
        entityType: 'User',
        entityId: id,
        metadataJson: { email: result.email }
      });

      return result;
    } catch (err: any) {
      if (err instanceof HttpException) throw err;
      if (err.code === 'P2003') {
        throw new HttpException('Não é possível excluir este usuário pois ele possui registros vinculados (auditoria). Tente desativá-lo.', HttpStatus.CONFLICT);
      }
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}


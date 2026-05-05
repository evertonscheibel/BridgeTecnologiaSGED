import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
import { SignatureSessionService } from './signature-session.service';
import { SignatureService } from './signature.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('signatures')
export class SignatureController {
  constructor(
    private readonly sessionService: SignatureSessionService,
    private readonly signatureService: SignatureService,
  ) {}

  @Post('session')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'RH', 'SESMT', 'Ambulatório')
  createSession(@Body() data: { employeeId: string; documentVersionId: string; authMethod: string; deviceId?: string }) {
    return this.sessionService.createSession(data);
  }

  @Get('session/:id')
  getSession(@Param('id') id: string) {
    return this.sessionService.findActiveSession(id);
  }

  @Post('confirm')
  confirm(@Body() body: { sessionId: string; pin: string }) {
    return this.signatureService.confirmSignature(body.sessionId, body.pin);
  }
}

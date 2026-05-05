import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { SignatureService } from './signature.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('signatures')
@UseGuards(JwtAuthGuard)
export class SignatureController {
  constructor(private readonly signatureService: SignatureService) {}

  @Post('sign')
  async sign(
    @Request() req,
    @Body('documentId') documentId: string,
    @Body('biometricScore') biometricScore: number,
  ) {
    return this.signatureService.signDocument(documentId, req.user.userId, biometricScore);
  }
}

import { Controller, Post, Body, Param, HttpCode } from '@nestjs/common';
import { BiometricService } from './biometric.service';

@Controller('biometric-gateway')
export class BiometricController {
  constructor(private readonly biometricService: BiometricService) {}

  /**
   * Control iD iDFace Webhook endpoint
   */
  @Post('event/:deviceId')
  @HttpCode(200)
  receiveEvent(@Param('deviceId') deviceId: string, @Body() payload: any) {
    return this.biometricService.handleDeviceEvent(deviceId, payload);
  }
}

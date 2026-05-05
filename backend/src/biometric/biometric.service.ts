import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { BiometricMockProvider } from './biometric-mock.provider';

@Injectable()
export class BiometricService {
  private readonly logger = new Logger(BiometricService.name);

  constructor(
    private prisma: PrismaService,
    private provider: BiometricMockProvider, // Easily switchable
  ) {}

  async handleDeviceEvent(deviceId: string, payload: any) {
    const employeeId = await this.provider.getEmployeeId(payload);
    
    // 1. Register Event
    const event = await this.prisma.biometricEvent.create({
      data: {
        deviceId,
        employeeId,
        eventType: payload.type || 'IDENTIFICATION',
        eventTime: new Date(),
        rawPayload: payload,
      },
    });

    this.logger.log(`Biometric event registered for device ${deviceId}, employee ${employeeId}`);

    // 2. Auto-associate with active signature session
    const activeSession = await this.prisma.signatureSession.findFirst({
      where: {
        employeeId: employeeId,
        status: 'STARTED',
        authMethod: 'FACIAL',
      },
      orderBy: { startedAt: 'desc' },
    });

    if (activeSession) {
      this.logger.log(`Associating biometric event with session ${activeSession.id}`);
      await this.prisma.signatureSession.update({
        where: { id: activeSession.id },
        data: { 
          status: 'CONFIRMED', 
          confirmedAt: new Date(),
          deviceId: deviceId 
        },
      });
      
      // Note: In a real flow, this would trigger the final signature creation
      // either here or via a separate confirmation step in the UI.
    }

    return event;
  }
}

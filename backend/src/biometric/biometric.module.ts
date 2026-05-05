import { Module } from '@nestjs/common';
import { BiometricService } from './biometric.service';
import { BiometricController } from './biometric.controller';
import { BiometricMockProvider } from './biometric-mock.provider';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [
    BiometricService,
    BiometricMockProvider, // Provide as the default for now
    PrismaService,
  ],
  controllers: [BiometricController],
  exports: [BiometricService],
})
export class BiometricModule {}

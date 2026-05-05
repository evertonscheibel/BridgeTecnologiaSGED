import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../common/storage.service';

@Controller('health')
export class HealthController {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  @Get()
  async check() {
    const checks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: { status: 'error' as string },
        storage: { status: 'error' as string, bucket: '', ready: false },
      },
    };

    // Database check
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.services.database = { status: 'ok' };
    } catch (err) {
      checks.services.database = { status: `error: ${err.message}` };
      checks.status = 'degraded';
    }

    // Storage check
    try {
      const storageHealth = await this.storage.isHealthy();
      checks.services.storage = storageHealth;
      if (!storageHealth.ready) {
        checks.status = 'degraded';
      }
    } catch (err) {
      checks.services.storage = { status: `error: ${err.message}`, bucket: '', ready: false };
      checks.status = 'degraded';
    }

    return checks;
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private prisma: PrismaService) {}

  async log(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    metadataJson?: any;
  }) {
    try {
      // Validate that userId exists before creating the audit log
      let validUserId = data.userId || null;
      if (validUserId) {
        const user = await this.prisma.user.findUnique({ where: { id: validUserId } });
        if (!user) {
          this.logger.warn(`User ID ${validUserId} not found for audit log, setting to null`);
          validUserId = null;
        }
      }

      return await this.prisma.auditLog.create({
        data: {
          userId: validUserId,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          metadataJson: data.metadataJson || {},
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create audit log: ${error.message}`, error.stack);
      // Don't throw - audit failures shouldn't break business operations
      return null;
    }
  }
}

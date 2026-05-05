import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, action: string, target: string, targetId?: string, oldValue?: any, newValue?: any) {
    // 1. Get last log to create chain
    const lastLog = await this.prisma.auditTrail.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    const previousHash = lastLog?.currentHash || 'genesis';
    
    // 2. Calculate current hash: SHA-256(previousHash + userId + action + timestamp)
    const content = `${previousHash}|${userId}|${action}|${target}|${Date.now()}`;
    const currentHash = crypto.createHash('sha256').update(content).digest('hex');

    // 3. Store log
    return this.prisma.auditTrail.create({
      data: {
        userId,
        action,
        target,
        targetId,
        oldValue,
        newValue,
        previousHash,
        currentHash,
      },
    });
  }
}

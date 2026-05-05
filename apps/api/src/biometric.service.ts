import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class BiometricService {
  private readonly logger = new Logger(BiometricService.name);
  private readonly deviceIp = process.env.IDFACE_IP || '192.168.1.100';
  private readonly sessionToken = process.env.IDFACE_TOKEN || 'test-token';

  /**
   * Simulates/Sends a request to iDFace to identify a person
   * In a real scenario, this would poll the device or receive a webhook
   */
  async validateFace(userId: string): Promise<{ success: boolean; score: number }> {
    try {
      this.logger.log(`Initiating facial validation for user ${userId} on device ${this.deviceIp}`);
      
      // Simulator: random score between 0.8 and 0.99
      const mockScore = 0.85 + Math.random() * 0.14;
      
      return {
        success: mockScore > 0.8,
        score: mockScore,
      };
    } catch (error) {
      this.logger.error('Failed to connect to iDFace device', error);
      return { success: false, score: 0 };
    }
  }

  async enrollUser(userId: string, facialTemplate: string) {
    this.logger.log(`Enrolling facial template for user ${userId}`);
    // Real implementation: POST /set_data.fcgi with user info and template
    return { success: true };
  }
}

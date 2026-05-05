import { Injectable } from '@nestjs/common';
import { BiometricProvider } from './biometric.interface';

@Injectable()
export class BiometricMockProvider implements BiometricProvider {
  async getEmployeeId(payload: any): Promise<string> {
    // Simulator: assume the payload contains the registration number (matricula)
    // and we map it to an employee.
    console.log('Mock Biometric Event Payload:', payload);
    return payload.employeeId || 'mock-employee-id';
  }

  async isDeviceOnline(deviceId: string): Promise<boolean> {
    return true;
  }
}

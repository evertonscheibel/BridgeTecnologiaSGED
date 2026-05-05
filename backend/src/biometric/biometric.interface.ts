export interface BiometricProvider {
  /**
   * Identifies the person from the raw device event payload
   */
  getEmployeeId(payload: any): Promise<string>;

  /**
   * Health check for the device
   */
  isDeviceOnline(deviceId: string): Promise<boolean>;
}

import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsNotificationService {
  private readonly logger = new Logger(SmsNotificationService.name);

  public async sendSms(
    to: string,
    message: string,
  ): Promise<{ success: boolean; messageId: string }> {
    // Mock SMS sending
    this.logger.log(`[MOCK] Sending SMS to ${to}`);

    this.logger.log(`Message: ${message}`);

    // Simulate some processing time
    await new Promise((resolve) => setTimeout(resolve, 50));

    return {
      success: true,
      messageId: `mock-sms-${Date.now()}`,
    };
  }
}

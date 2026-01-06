import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailNotificationService {
  private readonly logger = new Logger(EmailNotificationService.name);

  public async sendEmail(
    to: string,
    subject: string,
    content: string,
  ): Promise<{ success: boolean; messageId: string }> {
    // Mock email sending
    this.logger.log(`[MOCK] Sending email to ${to}`);

    this.logger.log(`Subject: ${subject}`);

    this.logger.log(`Content: ${content}`);

    // Simulate some processing time
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      success: true,
      messageId: `mock-email-${Date.now()}`,
    };
  }
}

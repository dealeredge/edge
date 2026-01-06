import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class InAppNotificationService {
  private readonly logger = new Logger(InAppNotificationService.name);

  public async sendInApp(
    userId: string,
    title: string,
    content: string,
  ): Promise<{ success: boolean; messageId: string }> {
    // Mock in-app notification
    this.logger.log(`[MOCK] Sending in-app notification to user ${userId}`);

    this.logger.log(`Title: ${title}`);

    this.logger.log(`Content: ${content}`);

    // Simulate some processing time
    await new Promise((resolve) => setTimeout(resolve, 50));

    return {
      success: true,
      messageId: `mock-inapp-${Date.now()}`,
    };
  }
}

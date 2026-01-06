import { MailerService } from '@nestjs-modules/mailer';
import { Job } from 'bull';

import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';

import { MAIL_QUEUE } from './constants';

interface EmailJobData {
  to: string;
  subject: string;
  template: string;
  context: Record<string, unknown>;
}

@Processor(MAIL_QUEUE)
export class MailProcessor {
  private readonly logger = new Logger(MailProcessor.name);

  constructor(private readonly mailerService: MailerService) {}

  @Process(MAIL_QUEUE)
  public async handleEmailSending(job: Job<EmailJobData>): Promise<void> {
    this.logger.debug(
      `Processing email job ${job.id} for ${job.data.to} (template: ${job.data.template})`,
    );

    try {
      await this.mailerService.sendMail({
        to: job.data.to,
        subject: job.data.subject,
        template: job.data.template,
        context: job.data.context,
      });

      this.logger.debug(
        `Successfully processed email job ${job.id} for ${job.data.to}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process email job ${job.id} for ${job.data.to}: ${error.message}`,
      );

      throw error;
    }
  }
}

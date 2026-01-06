import { Queue } from 'bull';

import { InjectQueue } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';

import { MAIL_QUEUE } from './constants';
import { DealershipActivationEmailDto } from './dto/dealership-activation-email.dto';
import { DealershipReactivationEmailDto } from './dto/dealership-reactivation-email.dto';
import { PasswordResetEmailDto } from './dto/password-reset-email.dto';
import { RegistrationConfirmationEmailDto } from './dto/registration-confirmation-email.dto';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@InjectQueue(MAIL_QUEUE) private readonly mailQueue: Queue) {}

  public async sendDealershipActivationEmail(
    data: DealershipActivationEmailDto,
  ): Promise<void> {
    this.logger.debug(`Queueing dealership activation email for: ${data.to}`);

    await this.mailQueue.add(
      MAIL_QUEUE,
      {
        to: data.to,
        subject: `DealerEdge - ${data.dealershipName} is now active!`,
        template: 'dealership-activation',
        context: {
          firstName: data.firstName,
          dealershipName: data.dealershipName,
          setupPasswordUrl: data.setupPasswordUrl,
        },
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    this.logger.debug(`Dealership activation email queued for: ${data.to}`);
  }

  public async sendDealershipReactivationEmail(
    data: DealershipReactivationEmailDto,
  ): Promise<void> {
    this.logger.debug(`Queueing dealership reactivation email for: ${data.to}`);

    await this.mailQueue.add(
      MAIL_QUEUE,
      {
        to: data.to,
        subject: `DealerEdge - ${data.dealershipName} has been reactivated`,
        template: 'dealership-reactivation',
        context: {
          firstName: data.firstName,
          dealershipName: data.dealershipName,
        },
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    this.logger.debug(`Dealership reactivation email queued for: ${data.to}`);
  }

  public async sendPasswordResetEmail(
    data: PasswordResetEmailDto,
  ): Promise<void> {
    this.logger.debug(`Queueing password reset email for: ${data.to}`);

    await this.mailQueue.add(
      MAIL_QUEUE,
      {
        to: data.to,
        subject: 'DealerEdge - Reset your password',
        template: 'password-reset',
        context: {
          firstName: data.firstName,
          dealershipName: data.dealershipName,
          resetPasswordUrl: data.resetPasswordUrl,
        },
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    this.logger.debug(`Password reset email queued for: ${data.to}`);
  }

  public async sendRegistrationConfirmationEmail(
    data: RegistrationConfirmationEmailDto,
  ): Promise<void> {
    this.logger.debug(
      `Queueing registration confirmation email for: ${data.to}`,
    );

    await this.mailQueue.add(
      MAIL_QUEUE,
      {
        to: data.to,
        subject: `DealerEdge - Welcome to ${data.dealershipName}`,
        template: 'registration-confirmation',
        context: {
          firstName: data.firstName,
          dealershipName: data.dealershipName,
        },
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    this.logger.debug(`Registration confirmation email queued for: ${data.to}`);
  }

  public async sendBulkEmail(
    emails: Array<{
      to: string;
      subject: string;
      template: string;
      context: Record<string, any>;
    }>,
  ): Promise<void> {
    this.logger.debug(`Queueing bulk emails: ${emails.length} recipients`);

    await Promise.all(
      emails.map((email) =>
        this.mailQueue.add(
          MAIL_QUEUE,
          {
            to: email.to,
            subject: email.subject,
            template: email.template,
            context: email.context,
          },
          {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
          },
        ),
      ),
    );

    this.logger.debug(`Bulk emails queued: ${emails.length} recipients`);
  }
}

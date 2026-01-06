import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';

import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { MAIL_QUEUE } from './constants';
import { MailProcessor } from './mail.processor';
import { MailService } from './mail.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: MAIL_QUEUE,
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const host = configService.getOrThrow<string>('SMTP_HOST');
        const port = configService.getOrThrow<number>('SMTP_PORT');
        const smtpUser = configService.getOrThrow<string>('SMTP_USERNAME');
        const smtpPass = configService.getOrThrow<string>('SMTP_PASSWORD');

        const transport = {
          host,
          port,
          secure: port === 465, // Use secure:true only if using port 465
          auth:
            smtpUser && smtpPass
              ? {
                  user: smtpUser,
                  pass: smtpPass,
                }
              : undefined,
          pool: true, // use pooled connections
          maxConnections: 5, // max number of connections in the pool
          maxMessages: 100, // max number of messages per connection
        };

        return {
          transport,
          defaults: {
            from: configService.getOrThrow('SMTP_FROM'),
          },
          template: {
            dir: join(process.cwd(), 'src', 'mail', 'templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    MailService,
    MailProcessor,
  ],
  exports: [MailService],
})
export class MailModule {}

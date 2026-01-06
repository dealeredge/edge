import { CommonModule } from '@libs/common';
import { MotiveRetailModule } from '@libs/motive-retail';

import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';

import { AnalyticsModule } from './analytics/analytics.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/auth.guard';
import { PermissionGuard } from './auth/guards/permission.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { ClaimsModule } from './claims/claims.module';
import { CommentsModule } from './comments/comments.module';
import { DealershipsModule } from './dealerships/dealerships.module';
import { DmsModule } from './dms/dms.module';
import { NotificationsModule } from './notifications/notifications.module';
import { OemConnectionsModule } from './oem-connections/oem-connections.module';
import { OemsModule } from './oems/oems.module';
import { RolesModule } from './roles/roles.module';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const isProduction =
          configService.getOrThrow('NODE_ENV') === 'production';

        return {
          redis: {
            host: configService.getOrThrow('REDIS_HOST', 'localhost'),
            port: configService.getOrThrow('REDIS_PORT', 6379),
            username: configService.getOrThrow('REDIS_USERNAME'),
            password: configService.getOrThrow('REDIS_PASSWORD'),
            tls: isProduction
              ? {
                  rejectUnauthorized: false,
                }
              : undefined,
          },
        };
      },
      inject: [ConfigService],
    }),
    MotiveRetailModule.forRootAsync(),
    ScheduleModule.forRoot(),
    CommonModule,
    AuthModule,
    DealershipsModule,
    UsersModule,
    ClaimsModule,
    CommentsModule,
    OemsModule,
    RolesModule,
    OemConnectionsModule,
    NotificationsModule,
    DmsModule,
    AnalyticsModule,
    StorageModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    {
      provide: APP_PIPE,
      useFactory: (): ValidationPipe =>
        new ValidationPipe({
          whitelist: true,
          transform: true,
          forbidNonWhitelisted: false,
          transformOptions: {
            enableImplicitConversion: false,
          },
        }),
    },
  ],
})
export class AppModule {}

import { HttpModule } from '@nestjs/axios';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { ITokenStorage } from './interfaces/token-storage.interface';
import {
  Environment,
  MotiveRetailServiceOptions,
  MotiveRetailService,
} from './motive-retail.service';

export interface MotiveRetailModuleOptions extends MotiveRetailServiceOptions {
  tokenStorage?: ITokenStorage;
}

export const MOTIVE_RETAIL_OPTIONS = 'MOTIVE_RETAIL_OPTIONS';

@Module({})
export class MotiveRetailModule {
  /**
   * Create module with synchronous configuration
   */
  public static forRoot(options: MotiveRetailModuleOptions): DynamicModule {
    return {
      module: MotiveRetailModule,
      imports: [
        HttpModule.register({
          timeout: 120000, // 2 minutes
        }),
      ],
      providers: [
        {
          provide: MOTIVE_RETAIL_OPTIONS,
          useValue: options,
        },
        MotiveRetailService,
      ],
      exports: [MotiveRetailService],
    };
  }

  /**
   * Create module with asynchronous configuration using ConfigService
   */
  public static forRootAsync(): DynamicModule {
    return {
      module: MotiveRetailModule,
      imports: [HttpModule.register({ timeout: 120000 }), ConfigModule],
      providers: [
        {
          provide: MOTIVE_RETAIL_OPTIONS,
          useFactory: (
            configService: ConfigService,
          ): MotiveRetailModuleOptions => {
            return {
              environment: configService.get<Environment>(
                'MOTIVE_RETAIL_ENVIRONMENT',
                Environment.PRODUCTION,
              ),
              appId: configService.getOrThrow<string>('MOTIVE_RETAIL_APP_ID'),
              secretKey: configService.getOrThrow<string>(
                'MOTIVE_RETAIL_SECRET_KEY',
              ),
              defaultDealerCode: configService.get<string>(
                'MOTIVE_RETAIL_DEFAULT_DEALER_CODE',
              ),
              defaultBodId: configService.get<string>(
                'MOTIVE_RETAIL_DEFAULT_BOD_ID',
              ),
              authApiVersion: configService.get<string>(
                'MOTIVE_RETAIL_AUTH_API_VERSION',
                'v1',
              ),
              resourceApiVersion: configService.get<string>(
                'MOTIVE_RETAIL_RESOURCE_API_VERSION',
                'v2',
              ),
            };
          },
          inject: [ConfigService],
        },
        MotiveRetailService,
      ],
      exports: [MotiveRetailService],
    };
  }

  /**
   * Create module with custom async configuration
   */
  public static forRootAsyncWithFactory(options: {
    useFactory: (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...args: any[]
    ) => Promise<MotiveRetailModuleOptions> | MotiveRetailModuleOptions;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    inject?: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    imports?: any[];
  }): DynamicModule {
    return {
      module: MotiveRetailModule,
      imports: [HttpModule, ...(options.imports || [])],
      providers: [
        {
          provide: MOTIVE_RETAIL_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        MotiveRetailService,
      ],
      exports: [MotiveRetailService],
    };
  }
}

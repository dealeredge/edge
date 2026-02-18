import { createBullBoard } from '@bull-board/api';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { ExpressAdapter } from '@bull-board/express';
import helmet from 'helmet';

import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { CLAIMS_QUEUE } from './claims/constants';
import { MAIL_QUEUE } from './mail/constants';

async function bootstrap(): Promise<void> {
  const logLevel = process.env.LOG_LEVEL || 'log';
  const logLevels: Record<string, string[]> = {
    debug: ['debug', 'log', 'warn', 'error'],
    log: ['log', 'warn', 'error'],
    warn: ['warn', 'error'],
    error: ['error'],
  };

  const app = await NestFactory.create(AppModule, {
    logger: (logLevels[logLevel] || logLevels.log) as any,
  });

  // Get ConfigService instance
  const configService = app.get(ConfigService);

  // Enable Helmet
  app.use(helmet());

  // Enable CORS
  app.enableCors({
    origin: configService.get('FRONTEND_URL', 'http://localhost:5173'), // Default to Vite's default port
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Setup Bull Board only in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    const serverAdapter = new ExpressAdapter();

    serverAdapter.setBasePath('/admin/queues');

    // Get Bull queues directly from the app
    const claimsQueue = app.get(`BullQueue_${CLAIMS_QUEUE}`);
    const mailQueue = app.get(`BullQueue_${MAIL_QUEUE}`);

    // Create adapters for both queues
    const claimsAdapter = new BullAdapter(claimsQueue, {
      readOnlyMode: false,
      allowRetries: true,
    });

    const mailAdapter = new BullAdapter(mailQueue, {
      readOnlyMode: true,
      allowRetries: false,
    });

    createBullBoard({
      queues: [claimsAdapter, mailAdapter],
      serverAdapter,
      options: {
        uiConfig: {
          boardTitle: 'DealerEdge',
        },
      },
    });

    app.use('/admin/queues', serverAdapter.getRouter());
  }

  const config = new DocumentBuilder()
    .setTitle('DealerEdge API')
    .setDescription('The DealerEdge API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [],
    deepScanRoutes: true,
  });

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  // Start the application on configured port
  const port = configService.get('PORT', 3000);

  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}`);

  console.log(`📖 API Documentation: http://localhost:${port}/api`);
  
  // Log Bull Board URL in development
  if (configService.get('NODE_ENV') !== 'production') {
    console.log(`📊 Bull Board: http://localhost:${port}/admin/queues`);
  }
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);

  process.exit(1);
});

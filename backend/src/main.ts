// FilmHub Network - NestJS Backend
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    const apiPrefix = configService.get<string>('API_PREFIX', 'api/v1');

    // Security
    app.use(helmet());

    // CORS
    app.enableCors({
        origin: configService.get<string>('CORS_ORIGINS', '').split(','),
        credentials: true,
    });

    // Compression
    app.use(compression());

    // Cookie parser
    app.use(cookieParser());

    // Global prefix
    app.setGlobalPrefix(apiPrefix);

    // API versioning
    app.enableVersioning({
        type: VersioningType.URI,
    });

    // Global pipes
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // Global filters
    app.useGlobalFilters(new HttpExceptionFilter());

    // Global interceptors
    app.useGlobalInterceptors(
        new LoggingInterceptor(),
        new TransformInterceptor(),
    );

    // Swagger documentation
    const config = new DocumentBuilder()
        .setTitle('FilmHub Network API')
        .setDescription('Social network for the film industry')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('auth', 'Authentication endpoints')
        .addTag('users', 'User management')
        .addTag('profiles', 'User profiles')
        .addTag('posts', 'Social feed')
        .addTag('connections', 'Social connections')
        .addTag('projects', 'Film projects')
        .addTag('marketplace', 'Marketplace listings')
        .addTag('bookings', 'Booking management')
        .addTag('messages', 'Messaging')
        .addTag('notifications', 'Notifications')
        .addTag('payments', 'Payment processing')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(port);

    console.log(`
    🚀 FilmHub Network API is running!
    📝 API: http://localhost:${port}/${apiPrefix}
    📚 Docs: http://localhost:${port}/api/docs
    🌍 Environment: ${configService.get<string>('NODE_ENV')}
  `);
}

bootstrap();

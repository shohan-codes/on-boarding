import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { API_PREFIX } from './app.constants';
import { AppModule } from './app.module';
import { createOpenApiDocument } from '@workspace/nestjs/openapi';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const logger = new Logger('Bootstrap');
    const port = process.env.PORT ?? 5000;
    const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

    app.setGlobalPrefix(API_PREFIX);
    app.enableCors({ origin: corsOrigin });
    app.enableShutdownHooks();

    const document = createOpenApiDocument(app, {
        title: process.env.API_TITLE ?? 'Commerce Onboarding API',
        description:
            process.env.API_DESCRIPTION ??
            'SaaS ecommerce onboarding and launch-readiness API',
        version: process.env.API_VERSION ?? '1.0.0',
    });
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(port);
    logger.log(`Server listening on port ${port}`);
}

void bootstrap();

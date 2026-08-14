import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX } from '../src/app.constants';
import { AppModule } from '../src/app.module';
import { createOpenApiDocument } from '@workspace/nestjs/openapi';

const serverDirectory = process.cwd();
const outputPath = resolve(serverDirectory, 'openapi.json');

process.loadEnvFile?.(resolve(serverDirectory, '.env'));

async function generateOpenApi() {
    const app = await NestFactory.create(AppModule, { logger: false });
    app.setGlobalPrefix(API_PREFIX);

    const document = createOpenApiDocument(app, {
        title: process.env.API_TITLE ?? 'Commerce Onboarding API',
        description:
            process.env.API_DESCRIPTION ??
            'SaaS ecommerce onboarding and launch-readiness API',
        version: process.env.API_VERSION ?? '1.0.0',
    });

    await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`);
    await app.close();

    new Logger('OpenAPI').log(`Generated ${outputPath}`);
}

void generateOpenApi();

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { API_PREFIX } from '@/app.constants';
import { AppModule } from '@/app.module';
import { PrismaClient } from '@prisma/client';

describe('Health API (e2e)', () => {
    let app: INestApplication<App>;

    beforeEach( async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PrismaClient)
            .useValue({ $connect: vi.fn(), $disconnect: vi.fn() })
            .compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix(API_PREFIX);
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    it('/api/v1 (GET)', async () => {
        await request(app.getHttpServer())
            .get('/api/v1')
            .expect(200)
            .expect(({ body }: { body: unknown }) => {
                expect(body).toEqual({
                    success: true,
                    data: {
                        name: 'Commerce Onboarding API',
                        status: 'ok',
                    },
                    message: '',
                    errors: [],
                });
            });
    });

    it('/api/v1/onboarding (GET) rejects unauthenticated access', async () => {
        await request(app.getHttpServer())
            .get('/api/v1/onboarding')
            .expect(401);
    });
});

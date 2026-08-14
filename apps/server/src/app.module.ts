import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AccountRole, Prisma, PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AuthSupportModule } from '@workspace/nestjs/auth';
import { JwtAuthGuard } from '@workspace/nestjs/guards';
import { RolesGuard } from '@workspace/nestjs/guards';
import { RequestLoggerMiddleware } from '@workspace/nestjs/middleware';
import { ResponseEnvelopeInterceptor } from '@workspace/nestjs/interceptors';
import { ApiValidationPipe } from '@workspace/nestjs/pipes';
import { DashboardModule } from './dashboard/dashboard.module';
import { MediaModule } from './media/media.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { PrismaModule } from '@workspace/nestjs/prisma';
import { StorefrontModule } from './storefront/storefront.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        ThrottlerModule.forRoot([
            {
                name: 'default',
                ttl: 60_000,
                limit: 120,
            },
        ]),
        PrismaModule.register({
            clientToken: PrismaClient,
            errors: Prisma,
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) =>
                new PrismaClient({
                    adapter: new PrismaPg({
                        connectionString:
                            config.getOrThrow<string>('DATABASE_URL'),
                    }),
                }),
        }),
        AuthSupportModule.registerAsync({
            allowedRoles: Object.values(AccountRole),
            jwt: {
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    secret: config.getOrThrow<string>('JWT_SECRET'),
                }),
            },
        }),
        AuthModule,
        OnboardingModule,
        DashboardModule,
        MediaModule,
        StorefrontModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
        {
            provide: APP_GUARD,
            useExisting: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useExisting: RolesGuard,
        },
        {
            provide: APP_PIPE,
            useClass: ApiValidationPipe,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: ResponseEnvelopeInterceptor,
        },
    ],
})
export class AppModule implements NestModule {

    configure(consumer: MiddlewareConsumer) {
        consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    }
}

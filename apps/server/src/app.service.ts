import { Injectable } from '@nestjs/common';
import { HealthResponse } from './app.dto';

@Injectable()
export class AppService {

    health(): HealthResponse {
        return {
            name: process.env.API_TITLE ?? 'Commerce Onboarding API',
            status: 'ok',
        };
    }
}

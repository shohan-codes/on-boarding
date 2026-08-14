import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { HealthResponse } from './app.dto';
import { ApiRoute } from '@workspace/nestjs/http';
import { Public } from '@workspace/nestjs/decorators';

@ApiTags('Health')
@Controller()
export class AppController {

    constructor(private readonly appService: AppService) {}

    @Public()
    @Get()
    @ApiRoute({
        summary: 'API health check',
        auth: false,
        responseType: HealthResponse,
    })
    health(): HealthResponse {
        return this.appService.health();
    }
}

import {
    Body,
    Controller,
    Get,
    Param,
    ParseEnumPipe,
    Patch,
    Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AccountRole, ChecklistKey } from '@prisma/client';
import { CurrentUser } from '@workspace/nestjs/decorators';
import { ApiRoute } from '@workspace/nestjs/http';
import { Roles } from '@workspace/nestjs/decorators';
import type { AuthUser } from '@workspace/nestjs/types';
import { DashboardResponse, UpdateChecklistRequest } from './dashboard.dto';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Roles(AccountRole.OWNER)
@Controller('stores/:storeId/dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) {}

    @Get()
    @ApiRoute({
        summary: 'Get the launch-readiness dashboard for an owned store',
        responseType: DashboardResponse,
        notFound: true,
    })
    getDashboard(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Param('storeId') storeId: string,
    ) {
        return this.dashboardService.getDashboard(user.id, storeId);
    }

    @Post('test-order')
    @ApiRoute({
        summary: 'Complete an idempotent onboarding test order',
        responseType: DashboardResponse,
        notFound: true,
    })
    completeTestOrder(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Param('storeId') storeId: string,
    ) {
        return this.dashboardService.completeTestOrder(user.id, storeId);
    }

    @Post('publish')
    @ApiRoute({
        summary: 'Publish a launch-ready storefront',
        responseType: DashboardResponse,
        notFound: true,
    })
    publishStore(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Param('storeId') storeId: string,
    ) {
        return this.dashboardService.publishStore(user.id, storeId);
    }

    @Patch('checklist/:key')
    @ApiRoute({
        summary: 'Update a manually tracked launch checklist item',
        responseType: DashboardResponse,
        notFound: true,
    })
    updateChecklist(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Param('storeId') storeId: string,
        @Param('key', new ParseEnumPipe(ChecklistKey)) key: ChecklistKey,
        @Body() request: UpdateChecklistRequest,
    ) {
        return this.dashboardService.updateChecklist(
            user.id,
            storeId,
            key,
            request,
        );
    }
}

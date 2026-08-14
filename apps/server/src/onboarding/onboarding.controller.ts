import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseEnumPipe,
    Patch,
    Post,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccountRole, OnboardingStep } from '@prisma/client';
import { CurrentUser } from '@workspace/nestjs/decorators';
import { ApiRoute } from '@workspace/nestjs/http';
import { Roles } from '@workspace/nestjs/decorators';
import type { AuthUser } from '@workspace/nestjs/types';
import {
    AvailablePaymentMethodResponse,
    CompleteOnboardingRequest,
    CompleteOnboardingResponse,
    CsvImportResponse,
    OnboardingMutationResponse,
    OnboardingResponse,
    SaveBusinessRequest,
    SaveDeliveryRequest,
    SavePaymentsRequest,
    SavePreferencesRequest,
    SaveProductSetupRequest,
    SaveStoreRequest,
    SaveTeamRequest,
    SkipOnboardingStepRequest,
} from './onboarding.dto';
import { MAX_PRODUCT_CSV_BYTES } from './onboarding.constants';
import { OnboardingService } from './onboarding.service';

@ApiTags('Onboarding')
@Roles(AccountRole.OWNER)
@Controller('onboarding')
export class OnboardingController {
    constructor(private readonly onboardingService: OnboardingService) {}

    @Get()
    @ApiRoute({
        summary: 'Get the current owner onboarding state',
        responseType: OnboardingResponse,
    })
    getOnboarding(@CurrentUser() user: AuthUser<AccountRole>) {
        return this.onboardingService.getOnboarding(user.id);
    }

    @Patch('business')
    @ApiRoute({
        summary: 'Save business information',
        responseType: OnboardingMutationResponse,
    })
    saveBusiness(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SaveBusinessRequest,
    ) {
        return this.onboardingService.saveBusiness(user.id, request);
    }

    @Patch('preferences')
    @ApiRoute({
        summary: 'Save store preferences',
        responseType: OnboardingMutationResponse,
    })
    savePreferences(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SavePreferencesRequest,
    ) {
        return this.onboardingService.savePreferences(user.id, request);
    }

    @Patch('store')
    @ApiRoute({
        summary: 'Save storefront identity and appearance',
        responseType: OnboardingMutationResponse,
        conflict: true,
    })
    saveStore(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SaveStoreRequest,
    ) {
        return this.onboardingService.saveStore(user.id, request);
    }

    @Patch('products')
    @ApiRoute({
        summary: 'Save product setup choice',
        responseType: OnboardingMutationResponse,
    })
    saveProducts(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SaveProductSetupRequest,
    ) {
        return this.onboardingService.saveProductSetup(user.id, request);
    }

    @Post('products/import/csv')
    @UseInterceptors(
        FileInterceptor('file', { limits: { fileSize: MAX_PRODUCT_CSV_BYTES } }),
    )
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiRoute({
        summary: 'Import onboarding products from CSV',
        status: HttpStatus.CREATED,
        responseType: CsvImportResponse,
    })
    importProductsCsv(
        @CurrentUser() user: AuthUser<AccountRole>,
        @UploadedFile()
        file: { buffer: Buffer; originalname: string; size: number },
    ) {
        return this.onboardingService.importProductsCsv(user.id, file);
    }

    @Get('payments/available')
    @ApiRoute({
        summary: 'List supported payment methods',
        responseType: AvailablePaymentMethodResponse,
        responseIsArray: true,
    })
    getAvailablePaymentMethods() {
        return this.onboardingService.getAvailablePaymentMethods();
    }

    @Patch('payments')
    @ApiRoute({
        summary: 'Save payment configuration',
        responseType: OnboardingMutationResponse,
    })
    savePayments(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SavePaymentsRequest,
    ) {
        return this.onboardingService.savePayments(user.id, request);
    }

    @Patch('delivery')
    @ApiRoute({
        summary: 'Save delivery configuration',
        responseType: OnboardingMutationResponse,
    })
    saveDelivery(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: SaveDeliveryRequest,
    ) {
        return this.onboardingService.saveDelivery(user.id, request);
    }

    @Patch('team')
    @ApiRoute({
        summary: 'Save team invitations',
        responseType: OnboardingMutationResponse,
    })
    saveTeam(@CurrentUser() user: AuthUser<AccountRole>, @Body() request: SaveTeamRequest) {
        return this.onboardingService.saveTeam(user.id, request);
    }

    @Post('steps/:step/skip')
    @HttpCode(HttpStatus.OK)
    @ApiRoute({
        summary: 'Skip an optional onboarding step',
        responseType: OnboardingMutationResponse,
    })
    skipStep(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Param('step', new ParseEnumPipe(OnboardingStep)) step: OnboardingStep,
        @Body() request: SkipOnboardingStepRequest,
    ) {
        return this.onboardingService.skipStep(
            user.id,
            step,
            request.confirmNoPhysicalDelivery === true,
        );
    }

    @Post('complete')
    @HttpCode(HttpStatus.OK)
    @ApiRoute({
        summary: 'Finalize onboarding and create the store exactly once',
        responseType: CompleteOnboardingResponse,
        conflict: true,
    })
    complete(
        @CurrentUser() user: AuthUser<AccountRole>,
        @Body() request: CompleteOnboardingRequest,
    ) {
        return this.onboardingService.completeOnboarding(user.id, request);
    }
}

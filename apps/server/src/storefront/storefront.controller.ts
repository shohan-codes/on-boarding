import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiRoute } from '@workspace/nestjs/http';
import { Public } from '@workspace/nestjs/decorators';
import { StorefrontResponse } from './storefront.dto';
import { StorefrontService } from './storefront.service';

@ApiTags('Storefront')
@Public()
@Controller('storefront')
export class StorefrontController {

    constructor(private readonly storefrontService: StorefrontService) {}

    @Get(':slug')
    @ApiRoute({
        summary: 'Get a published storefront',
        auth: false,
        notFound: true,
        responseType: StorefrontResponse,
    })
    getPublishedStore(@Param('slug') slug: string) {
        return this.storefrontService.getPublishedStore(slug);
    }
}

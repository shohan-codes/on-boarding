import {
    Controller,
    Get,
    HttpStatus,
    Param,
    Post,
    Res,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiProduces, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { AccountRole } from '@prisma/client';
import { ApiRoute } from '@workspace/nestjs/http';
import { Public } from '@workspace/nestjs/decorators';
import { Roles } from '@workspace/nestjs/decorators';
import { SkipEnvelope } from '@workspace/nestjs/decorators';
import {
    DEFAULT_MAX_IMAGE_BYTES,
    LocalImageStorageService,
    type UploadedImage,
} from '@workspace/nestjs/media';
import { MediaUploadResponse } from './media.dto';

@ApiTags('Media')
@Controller('media')
export class MediaController {
    constructor(private readonly imageStorage: LocalImageStorageService) {}

    @Post('images')
    @Roles(AccountRole.OWNER)
    @UseInterceptors(
        FileInterceptor('file', {
            limits: { fileSize: DEFAULT_MAX_IMAGE_BYTES },
        }),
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
        summary: 'Upload a store or product image',
        status: HttpStatus.CREATED,
        responseType: MediaUploadResponse,
    })
    uploadImage(@UploadedFile() file?: UploadedImage) {
        return this.imageStorage.saveImage(file, {
            publicPathPrefix: '/api/v1/media/images',
        });
    }

    @Get('images/:fileName')
    @Public()
    @SkipEnvelope()
    @ApiProduces('image/jpeg', 'image/png', 'image/webp')
    @ApiRoute({
        summary: 'Read an uploaded image',
        auth: false,
        notFound: true,
        envelope: false,
        dataSchema: { type: 'string', format: 'binary' },
    })
    async getImage(
        @Param('fileName') fileName: string,
        @Res() response: Response,
    ) {
        const filePath = await this.imageStorage.resolveImagePath(fileName);
        response.sendFile(filePath);
    }
}

import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { LocalImageStorageService } from '@workspace/nestjs/media';

@Module({
    controllers: [MediaController],
    providers: [LocalImageStorageService],
})
export class MediaModule {}

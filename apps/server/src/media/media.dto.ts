import { ApiProperty } from '@nestjs/swagger';

export class MediaUploadResponse {
    @ApiProperty({
        example:
            '/api/v1/media/images/550e8400-e29b-41d4-a716-446655440000.png',
    })
    url!: string;
}

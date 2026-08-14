import { ApiProperty } from '@nestjs/swagger';

export class HealthResponse {
    @ApiProperty({ example: 'Starter API', description: 'API service name' })
    name!: string;

    @ApiProperty({ example: 'ok', description: 'Current service status' })
    status!: string;
}

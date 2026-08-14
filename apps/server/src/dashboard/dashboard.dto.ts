import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ChecklistKey, ChecklistStatus } from '@prisma/client';
import {
    IsEnum,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
} from 'class-validator';

export class StoreSummaryResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty()
    name!: string;

    @ApiProperty()
    slug!: string;

    @ApiProperty()
    currency!: string;

    @ApiProperty()
    trialPlan!: string;

    @ApiProperty({ type: String, nullable: true })
    trialEndsAt!: string | null;
}

export class LaunchChecklistItemResponse {
    @ApiProperty({ enum: ChecklistKey })
    key!: ChecklistKey;

    @ApiProperty()
    label!: string;

    @ApiProperty()
    description!: string;

    @ApiProperty({ enum: ChecklistStatus })
    status!: ChecklistStatus;

    @ApiProperty()
    href!: string;
}

export class DashboardResponse {
    @ApiProperty({ type: StoreSummaryResponse })
    store!: StoreSummaryResponse;

    @ApiProperty({ type: [LaunchChecklistItemResponse] })
    checklist!: LaunchChecklistItemResponse[];

    @ApiProperty()
    completedItems!: number;

    @ApiProperty()
    totalItems!: number;

    @ApiProperty()
    readyToProcessPaidOrders!: boolean;

    @ApiProperty()
    readyToPublish!: boolean;
}

export class UpdateChecklistRequest {
    @ApiProperty({ enum: ChecklistStatus })
    @IsEnum(ChecklistStatus)
    status!: ChecklistStatus;

    @ApiPropertyOptional({
        description:
            'Optional custom domain when completing the domain checklist item.',
        example: 'https://shop.example.com',
    })
    @IsOptional()
    @IsUrl({ require_protocol: true })
    @MaxLength(2048)
    customDomain?: string;

    @ApiPropertyOptional({
        description: 'Optional note for a deferred checklist item.',
    })
    @IsOptional()
    @IsString()
    @MaxLength(240)
    note?: string;
}

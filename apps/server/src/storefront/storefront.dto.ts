import { ApiProperty } from '@nestjs/swagger';

export class StorefrontProductResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty()
    name!: string;

    @ApiProperty()
    price!: number;

    @ApiProperty()
    currency!: string;

    @ApiProperty({ type: String, nullable: true })
    category!: string | null;

    @ApiProperty({ type: String, nullable: true })
    imageUrl!: string | null;
}

export class StorefrontResponse {
    @ApiProperty()
    name!: string;

    @ApiProperty()
    slug!: string;

    @ApiProperty()
    theme!: string;

    @ApiProperty({ type: String, nullable: true })
    logoUrl!: string | null;

    @ApiProperty({ type: String, nullable: true })
    brandColor!: string | null;

    @ApiProperty({ type: String, nullable: true })
    description!: string | null;

    @ApiProperty({ type: [StorefrontProductResponse] })
    products!: StorefrontProductResponse[];
}

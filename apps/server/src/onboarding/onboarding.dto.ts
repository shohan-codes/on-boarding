import { Type } from 'class-transformer';
import {
    ArrayMaxSize,
    ArrayMinSize,
    ArrayUnique,
    IsArray,
    IsBoolean,
    IsDefined,
    IsEmail,
    IsEnum,
    IsHexColor,
    IsIn,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUrl,
    Length,
    Max,
    MaxLength,
    Matches,
    Min,
    ValidateIf,
    ValidateNested,
} from 'class-validator';
import {
    ApiProperty,
    ApiPropertyOptional,
    IntersectionType,
    OmitType,
    PartialType,
    PickType,
} from '@nestjs/swagger';
import {
    INVITABLE_STORE_ROLE_KEYS,
    PAYMENT_METHOD_KEY,
    PAYMENT_METHOD_KEYS,
    type InvitableStoreRoleKey,
    type PaymentMethodKey,
} from './onboarding.constants';
import {
    InvitationStatus,
    OnboardingStatus,
    OnboardingStep,
    OnboardingStepStatus,
    OperatingMode,
    OfferingType,
    PaymentMethodType,
    ProductSetupMethod,
    ProductSource,
} from '@prisma/client';

const PHONE_PATTERN = /^[0-9+().\-\s]{5,30}$/;
const TIME_ZONE_PATTERN = /^(?:UTC|GMT|[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+)$/;

export class CompleteStepRequest {
    @ApiPropertyOptional({ default: true })
    @IsOptional()
    @IsBoolean()
    complete?: boolean;
}

export class SaveBusinessRequest extends CompleteStepRequest {
    @ApiPropertyOptional({ example: 'Northstar Goods' })
    @IsOptional()
    @IsString()
    @Length(2, 120)
    businessName?: string;

    @ApiPropertyOptional({ example: 'Retail' })
    @IsOptional()
    @IsString()
    @Length(2, 80)
    industry?: string;

    @ApiPropertyOptional({ example: 'owner@example.com' })
    @IsOptional()
    @IsEmail()
    businessEmail?: string;

    @ApiPropertyOptional({ example: '+1 555 0100' })
    @IsOptional()
    @IsString()
    @Matches(PHONE_PATTERN, { message: 'businessPhone must be a valid phone number' })
    businessPhone?: string;

    @ApiPropertyOptional({ example: 'US' })
    @IsOptional()
    @IsString()
    @Matches(/^[A-Za-z]{2}$/, { message: 'country must be a 2-letter country code' })
    country?: string;

    @ApiPropertyOptional({ example: 'USD' })
    @IsOptional()
    @IsString()
    @Matches(/^[A-Za-z]{3}$/, { message: 'currency must be a 3-letter currency code' })
    currency?: string;

    @ApiPropertyOptional({ example: 'America/New_York' })
    @IsOptional()
    @IsString()
    @Length(3, 80)
    @Matches(TIME_ZONE_PATTERN, { message: 'timeZone must be a valid IANA time zone' })
    timeZone?: string;
}

export class SavePreferencesRequest extends CompleteStepRequest {
    @ApiPropertyOptional({ enum: OperatingMode })
    @IsOptional()
    @IsEnum(OperatingMode)
    operatingMode?: OperatingMode;

    @ApiPropertyOptional({ enum: OfferingType })
    @IsOptional()
    @IsEnum(OfferingType)
    offeringType?: OfferingType;

    @ApiPropertyOptional({ example: 50, minimum: 0, maximum: 1000000 })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(1_000_000)
    estimatedProductCount?: number;

    @ApiPropertyOptional({
        type: [String],
        example: ['instagram', 'marketplace'],
    })
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(20)
    @IsString({ each: true })
    @Matches(/\S/, {
        each: true,
        message: 'sellingChannels must not contain blank values',
    })
    @MaxLength(100, { each: true })
    sellingChannels?: string[];

    @ApiPropertyOptional({ example: 'https://shop.example.com' })
    @IsOptional()
    @IsUrl({ require_protocol: true })
    @MaxLength(2048)
    existingStoreUrl?: string;

    @ApiPropertyOptional({ example: 'Launch my first online store' })
    @IsOptional()
    @IsString()
    @Length(2, 240)
    primaryGoal?: string;
}

export class SaveStoreRequest extends CompleteStepRequest {
    @ApiPropertyOptional({ example: 'northstar-goods' })
    @IsOptional()
    @IsString()
    @Length(3, 63)
    storeSlug?: string;

    @ApiPropertyOptional({ example: 'minimal' })
    @IsOptional()
    @IsString()
    @Length(2, 60)
    storeTheme?: string;

    @ApiPropertyOptional({ example: '/api/v1/media/images/example.png' })
    @IsOptional()
    @IsString()
    @MaxLength(2048)
    @Matches(/^(?:https?:\/\/|\/api\/v1\/media\/images\/)/, {
        message: 'logoUrl must be an HTTP(S) URL or an uploaded media path',
    })
    logoUrl?: string;

    @ApiPropertyOptional({ example: '#111827' })
    @IsOptional()
    @IsHexColor()
    brandColor?: string;

    @ApiPropertyOptional({ example: 'Everyday goods, carefully selected.' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    storeDescription?: string;
}

export class ManualProductInput {
    @ApiProperty({ example: 'Canvas Tote Bag' })
    @IsString()
    @Length(2, 160)
    name!: string;

    @ApiProperty({ example: 29.99, minimum: 0 })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    price!: number;

    @ApiPropertyOptional({ example: 'Accessories' })
    @IsOptional()
    @IsString()
    @Length(1, 100)
    category?: string;

    @ApiProperty({ example: 25, minimum: 0 })
    @IsInt()
    @Min(0)
    inventory!: number;

    @ApiPropertyOptional({ example: '/api/v1/media/images/product.jpg' })
    @IsOptional()
    @IsString()
    @MaxLength(2048)
    @Matches(/^(?:https?:\/\/|\/api\/v1\/media\/images\/)/, {
        message: 'imageUrl must be an HTTP(S) URL or an uploaded media path',
    })
    imageUrl?: string;
}

export class SaveProductSetupRequest extends CompleteStepRequest {
    @ApiProperty({ enum: ProductSetupMethod })
    @IsEnum(ProductSetupMethod)
    setupMethod!: ProductSetupMethod;

    @ApiPropertyOptional({ type: ManualProductInput })
    @ValidateIf(
        (request: SaveProductSetupRequest, value: unknown) =>
            value !== undefined || request.setupMethod === ProductSetupMethod.MANUAL,
    )
    @IsDefined()
    @ValidateNested()
    @Type(() => ManualProductInput)
    manualProduct?: ManualProductInput;

    @ApiPropertyOptional({ example: 'existing-platform' })
    @ValidateIf(
        (request: SaveProductSetupRequest, value: unknown) =>
            value !== undefined || request.setupMethod === ProductSetupMethod.PLATFORM,
    )
    @IsString()
    @Length(2, 80)
    platformName?: string;

    @ApiPropertyOptional({ example: 'https://store.example.com' })
    @ValidateIf(
        (request: SaveProductSetupRequest, value: unknown) =>
            value !== undefined || request.setupMethod === ProductSetupMethod.PLATFORM,
    )
    @IsUrl({ require_protocol: true })
    @MaxLength(2048)
    platformStoreUrl?: string;
}

export class PaymentMethodInput {
    @ApiProperty({ enum: PAYMENT_METHOD_KEYS })
    @IsIn(PAYMENT_METHOD_KEYS)
    key!: PaymentMethodKey;

    @ApiProperty({ enum: PaymentMethodType })
    @IsEnum(PaymentMethodType)
    type!: PaymentMethodType;

    @ApiPropertyOptional({ example: PAYMENT_METHOD_KEY.CARD_PROVIDER })
    @ValidateIf(
        (method: PaymentMethodInput, value: unknown) =>
            value !== undefined || method.type === PaymentMethodType.PROVIDER,
    )
    @IsString()
    @Length(2, 80)
    providerKey?: string;

    @ApiPropertyOptional({ example: 'merchant-account-reference' })
    @ValidateIf(
        (method: PaymentMethodInput, value: unknown) =>
            value !== undefined ||
            (method.type === PaymentMethodType.PROVIDER && method.enabled),
    )
    @IsNotEmpty()
    @IsString()
    @MaxLength(160)
    accountReference?: string;

    @ApiProperty({ default: true })
    @IsBoolean()
    enabled!: boolean;
}

export class SavePaymentsRequest extends CompleteStepRequest {
    @ApiProperty({ type: [PaymentMethodInput] })
    @IsArray()
    @ArrayMaxSize(20)
    @ArrayUnique((method: PaymentMethodInput | null | undefined) => method?.key)
    @ValidateNested({ each: true })
    @Type(() => PaymentMethodInput)
    paymentMethods!: PaymentMethodInput[];
}

export class SaveDeliveryRequest extends CompleteStepRequest {
    @ApiPropertyOptional({ example: 'Brooklyn, NY' })
    @IsOptional()
    @IsString()
    @Length(2, 160)
    shippingOrigin?: string;

    @ApiPropertyOptional({ type: [String], example: ['US', 'CA'] })
    @IsOptional()
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(100)
    @IsString({ each: true })
    @Matches(/\S/, {
        each: true,
        message: 'supportedDeliveryAreas must not contain blank values',
    })
    @MaxLength(120, { each: true })
    supportedDeliveryAreas?: string[];

    @ApiPropertyOptional({ example: 5.99, minimum: 0 })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    standardDeliveryCharge?: number;

    @ApiPropertyOptional({ example: 75, minimum: 0 })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    freeDeliveryThreshold?: number;

    @ApiPropertyOptional({ default: false })
    @IsOptional()
    @IsBoolean()
    localPickup?: boolean;

    @ApiPropertyOptional({ example: '3–5 business days' })
    @IsOptional()
    @IsString()
    @Length(2, 120)
    estimatedDeliveryTime?: string;
}

export class TeamInvitationInput {
    @ApiProperty({ example: 'teammate@example.com' })
    @IsEmail()
    @MaxLength(254)
    email!: string;

    @ApiProperty({
        example: INVITABLE_STORE_ROLE_KEYS[0],
        enum: INVITABLE_STORE_ROLE_KEYS,
    })
    @IsString()
    @IsIn(INVITABLE_STORE_ROLE_KEYS)
    roleKey!: InvitableStoreRoleKey;

    @ApiPropertyOptional({ example: 'Welcome to the store team.' })
    @IsOptional()
    @IsString()
    @MaxLength(300)
    message?: string;
}

export class SaveTeamRequest extends CompleteStepRequest {
    @ApiProperty({ type: [TeamInvitationInput] })
    @IsArray()
    @ArrayMaxSize(50)
    @ArrayUnique((invite: TeamInvitationInput | null | undefined) =>
        typeof invite?.email === 'string'
            ? invite.email.trim().toLowerCase()
            : invite?.email,
    )
    @ValidateNested({ each: true })
    @Type(() => TeamInvitationInput)
    invitations!: TeamInvitationInput[];
}

export class CompleteOnboardingRequest {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @Length(2, 60)
    selectedPlanKey?: string;
}

export class StepProgressResponse {
    @ApiProperty({ enum: OnboardingStep })
    step!: OnboardingStep;

    @ApiProperty({ enum: OnboardingStepStatus })
    status!: OnboardingStepStatus;

    @ApiProperty({ type: String, nullable: true })
    completedAt!: string | null;

    @ApiProperty({ type: String, nullable: true })
    skippedAt!: string | null;
}

export class ProductDraftResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty({ enum: ProductSource })
    source!: ProductSource;

    @ApiProperty()
    name!: string;

    @ApiProperty()
    price!: number;

    @ApiProperty({ type: String, nullable: true })
    category!: string | null;

    @ApiProperty()
    inventory!: number;

    @ApiProperty({ type: String, nullable: true })
    imageUrl!: string | null;
}

export class PaymentDraftResponse {
    @ApiProperty()
    key!: string;

    @ApiProperty({ enum: PaymentMethodType })
    type!: PaymentMethodType;

    @ApiProperty({ type: String, nullable: true })
    providerKey!: string | null;

    @ApiProperty({ type: String, nullable: true })
    accountReference!: string | null;

    @ApiProperty()
    enabled!: boolean;
}

export class TeamInvitationResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty()
    email!: string;

    @ApiProperty({ enum: INVITABLE_STORE_ROLE_KEYS })
    roleKey!: InvitableStoreRoleKey;

    @ApiProperty({ type: String, nullable: true })
    message!: string | null;

    @ApiProperty({ enum: InvitationStatus })
    status!: InvitationStatus;
}

export class OnboardingResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty({ enum: OnboardingStatus })
    status!: OnboardingStatus;

    @ApiProperty({ enum: OnboardingStep })
    currentStep!: OnboardingStep;

    @ApiProperty({ type: [StepProgressResponse] })
    steps!: StepProgressResponse[];

    @ApiProperty({ type: String, nullable: true }) businessName!: string | null;
    @ApiProperty({ type: String, nullable: true }) industry!: string | null;
    @ApiProperty({ type: String, nullable: true }) businessEmail!:
        string | null;
    @ApiProperty({ type: String, nullable: true }) businessPhone!:
        string | null;
    @ApiProperty({ type: String, nullable: true }) country!: string | null;
    @ApiProperty({ type: String, nullable: true }) currency!: string | null;
    @ApiProperty({ type: String, nullable: true }) timeZone!: string | null;
    @ApiProperty({ enum: OperatingMode, nullable: true })
    operatingMode!: OperatingMode | null;
    @ApiProperty({ enum: OfferingType, nullable: true })
    offeringType!: OfferingType | null;
    @ApiProperty({ type: Number, nullable: true }) estimatedProductCount!:
        number | null;
    @ApiProperty({ type: [String] }) sellingChannels!: string[];
    @ApiProperty({ type: String, nullable: true }) existingStoreUrl!:
        string | null;
    @ApiProperty({ type: String, nullable: true }) primaryGoal!: string | null;
    @ApiProperty({ type: String, nullable: true }) storeSlug!: string | null;
    @ApiProperty({ type: String, nullable: true }) storeTheme!: string | null;
    @ApiProperty({ type: String, nullable: true }) logoUrl!: string | null;
    @ApiProperty({ type: String, nullable: true }) brandColor!: string | null;
    @ApiProperty({ type: String, nullable: true }) storeDescription!:
        string | null;
    @ApiProperty({ enum: ProductSetupMethod, nullable: true })
    productSetupMethod!: ProductSetupMethod | null;
    @ApiProperty({ type: String, nullable: true }) productImportSource!:
        string | null;
    @ApiProperty({ type: String, nullable: true }) productImportUrl!:
        string | null;
    @ApiProperty({ type: [ProductDraftResponse] })
    productDrafts!: ProductDraftResponse[];
    @ApiProperty({ type: [PaymentDraftResponse] })
    paymentDrafts!: PaymentDraftResponse[];
    @ApiProperty({ type: String, nullable: true }) shippingOrigin!:
        string | null;
    @ApiProperty({ type: [String] }) supportedDeliveryAreas!: string[];
    @ApiProperty({ type: Number, nullable: true }) standardDeliveryCharge!:
        number | null;
    @ApiProperty({ type: Number, nullable: true }) freeDeliveryThreshold!:
        number | null;
    @ApiProperty() localPickup!: boolean;
    @ApiProperty({ type: String, nullable: true }) estimatedDeliveryTime!:
        string | null;
    @ApiProperty() deliveryRequired!: boolean;
    @ApiProperty({ type: [TeamInvitationResponse] })
    invitations!: TeamInvitationResponse[];
    @ApiProperty({ type: String, nullable: true }) completedAt!: string | null;
    @ApiProperty({ type: String, nullable: true }) storeId!: string | null;
    @ApiProperty({ type: String, nullable: true }) dashboardPath!:
        string | null;
}

const ONBOARDING_PROGRESS_FIELDS = [
    'id',
    'status',
    'currentStep',
    'steps',
    'completedAt',
    'storeId',
    'dashboardPath',
] as const;

export class OnboardingMutationResponse extends IntersectionType(
    PickType(OnboardingResponse, ONBOARDING_PROGRESS_FIELDS),
    PartialType(OmitType(OnboardingResponse, ONBOARDING_PROGRESS_FIELDS)),
) {}

export class CompleteOnboardingResponse {
    @ApiProperty()
    storeId!: string;

    @ApiProperty()
    storeSlug!: string;

    @ApiProperty()
    dashboardPath!: string;

    @ApiProperty({ example: true })
    completed!: boolean;
}

export class AvailablePaymentMethodResponse {
    @ApiProperty({ enum: PAYMENT_METHOD_KEYS })
    key!: PaymentMethodKey;

    @ApiProperty()
    name!: string;

    @ApiProperty({ enum: PaymentMethodType })
    type!: PaymentMethodType;

    @ApiProperty()
    description!: string;
}

export class CsvImportResponse {
    @ApiProperty()
    imported!: number;

    @ApiProperty()
    skipped!: number;
}

export class SkipOnboardingStepRequest {
    @ApiPropertyOptional({
        description:
            'Required when delivery is skipped for a digital-products-only business.',
        default: false,
    })
    @IsOptional()
    @IsBoolean()
    confirmNoPhysicalDelivery?: boolean;
}

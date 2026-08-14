import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PaymentMethodType, ProductSetupMethod } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { buildValidationErrors } from '@workspace/nestjs/utils';
import { PAYMENT_METHOD_KEY } from './onboarding.constants';
import {
    SaveBusinessRequest,
    SaveDeliveryRequest,
    SavePaymentsRequest,
    SaveProductSetupRequest,
} from './onboarding.dto';

describe('onboarding DTO validation', () => {
    it('validates supplied PATCH fields without requiring unrelated fields', async () => {
        const request = plainToInstance(SaveBusinessRequest, {
            businessName: 'Updated Store',
            complete: true,
        });

        expect(await validate(request)).toEqual([]);
    });

    it('requires manual product details for manual setup', async () => {
        const request = plainToInstance(SaveProductSetupRequest, {
            setupMethod: ProductSetupMethod.MANUAL,
            complete: true,
        });

        expect(buildValidationErrors(await validate(request))).toMatchObject({
            manualProduct: expect.any(String),
        });
    });

    it('requires platform fields for platform setup', async () => {
        const request = plainToInstance(SaveProductSetupRequest, {
            setupMethod: ProductSetupMethod.PLATFORM,
            complete: true,
        });

        expect(buildValidationErrors(await validate(request))).toMatchObject({
            platformName: expect.any(String),
            platformStoreUrl: expect.any(String),
        });
    });

    it('keeps conditional payment errors on the matching array item', async () => {
        const request = plainToInstance(SavePaymentsRequest, {
            paymentMethods: [
                {
                    key: PAYMENT_METHOD_KEY.MANUAL,
                    type: PaymentMethodType.MANUAL,
                    enabled: true,
                },
                {
                    key: PAYMENT_METHOD_KEY.CARD_PROVIDER,
                    type: PaymentMethodType.PROVIDER,
                    providerKey: PAYMENT_METHOD_KEY.CARD_PROVIDER,
                    enabled: true,
                },
            ],
        });

        const errors = buildValidationErrors(await validate(request));

        expect(errors).toMatchObject({
            paymentMethods: [
                null,
                { accountReference: expect.any(String) },
            ],
        });
    });

    it('validates an account reference whenever one is supplied', async () => {
        const request = plainToInstance(SavePaymentsRequest, {
            paymentMethods: [
                {
                    key: PAYMENT_METHOD_KEY.CARD_PROVIDER,
                    type: PaymentMethodType.PROVIDER,
                    providerKey: PAYMENT_METHOD_KEY.CARD_PROVIDER,
                    enabled: false,
                    accountReference: 123,
                },
            ],
        });

        const errors = buildValidationErrors(await validate(request));

        expect(errors).toMatchObject({
            paymentMethods: [{ accountReference: expect.any(String) }],
        });
    });

    it('rejects an explicitly empty delivery area list', async () => {
        const request = plainToInstance(SaveDeliveryRequest, {
            supportedDeliveryAreas: [],
            complete: false,
        });

        expect(buildValidationErrors(await validate(request))).toMatchObject({
            supportedDeliveryAreas: expect.any(String),
        });
    });

    it('rejects blank delivery area values', async () => {
        const request = plainToInstance(SaveDeliveryRequest, {
            supportedDeliveryAreas: ['US', '   '],
            complete: false,
        });

        expect(buildValidationErrors(await validate(request))).toMatchObject({
            supportedDeliveryAreas: expect.any(String),
        });
    });
});

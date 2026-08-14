import { BadRequestException } from '@nestjs/common';
import {
    InvitationStatus,
    OnboardingStatus,
    OnboardingStep,
    OnboardingStepStatus,
    OfferingType,
    OperatingMode,
    PaymentMethodType,
    ProductSetupMethod,
    ProductSource,
    PrismaClient,
} from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPrismaMock } from '@workspace/nestjs/prisma/testing';
import {
    ONBOARDING_PRODUCT_SOURCE_KEY,
    PAYMENT_METHOD_KEY,
    STORE_ROLE_KEY,
} from './onboarding.constants';
import type { OnboardingFinalizerService } from './onboarding-finalizer.service';
import { productSourceKey } from './onboarding-product-import';
import { OnboardingService } from './onboarding.service';

const prismaMock = createPrismaMock<PrismaClient>();

const ownerId = 'user_1';

function completedStep(step: OnboardingStep) {
    return {
        step,
        status: OnboardingStepStatus.COMPLETED,
        completedAt: new Date().toISOString(),
        skippedAt: null,
    };
}

function session(overrides: Record<string, unknown> = {}) {
    return {
        id: 'onboarding_1',
        ownerId,
        status: OnboardingStatus.IN_PROGRESS,
        currentStep: OnboardingStep.REVIEW,
        businessName: 'Northstar Goods',
        industry: 'Retail',
        businessEmail: 'owner@example.com',
        businessPhone: '+1 555 0100',
        country: 'US',
        currency: 'USD',
        timeZone: 'America/New_York',
        operatingMode: OperatingMode.ONLINE_ONLY,
        offeringType: OfferingType.PRODUCTS,
        estimatedProductCount: 10,
        sellingChannels: [],
        existingStoreUrl: null,
        primaryGoal: 'Launch online',
        storeSlug: 'northstar-goods',
        storeTheme: 'minimal',
        logoUrl: null,
        brandColor: null,
        storeDescription: null,
        productSetupMethod: null,
        productImportSource: null,
        productImportUrl: null,
        shippingOrigin: null,
        supportedDeliveryAreas: [],
        standardDeliveryCharge: null,
        freeDeliveryThreshold: null,
        localPickup: false,
        estimatedDeliveryTime: null,
        deliveryRequired: true,
        selectedPlanKey: 'trial',
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        steps: [
            completedStep(OnboardingStep.BUSINESS),
            completedStep(OnboardingStep.PREFERENCES),
        ],
        productDrafts: [],
        paymentDrafts: [],
        invitations: [],
        store: null,
        ...overrides,
    };
}

describe('OnboardingService', () => {
    const finalizer = {
        complete: vi.fn(),
    };
    let service: OnboardingService;

    beforeEach(() => {
        finalizer.complete.mockReset();
        service = new OnboardingService(
            prismaMock,
            finalizer as unknown as OnboardingFinalizerService,
        );
        prismaMock.user.findUnique.mockResolvedValue({ id: ownerId } as never);
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);
    });

    it('delegates valid finalization to the finalizer', async () => {
        const current = session();
        prismaMock.onboardingSession.upsert.mockResolvedValue(current as never);
        finalizer.complete.mockResolvedValue({
            storeId: 'store_1',
            storeSlug: 'northstar-goods',
            dashboardPath: '/dashboard/store_1',
            completed: true,
        });

        const result = await service.completeOnboarding(ownerId, {});

        expect(finalizer.complete).toHaveBeenCalledWith(ownerId, current, {});
        expect(result.storeId).toBe('store_1');
    });

    it('rejects whitespace-only required values when completing a step', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({ businessName: null }) as never,
        );

        await expect(
            service.saveBusiness(ownerId, {
                businessName: '   ',
                complete: true,
            }),
        ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('preserves completed onboarding status when settings are edited later', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({
                status: OnboardingStatus.COMPLETED,
                store: { id: 'store_1', slug: 'northstar-goods' },
            }) as never,
        );
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );
        prismaMock.onboardingSession.update.mockResolvedValue(
            session({
                status: OnboardingStatus.COMPLETED,
                store: undefined,
            }) as never,
        );

        await service.saveBusiness(ownerId, {
            businessName: 'Northstar Goods Updated',
            complete: true,
        });

        expect(prismaMock.onboardingSession.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: OnboardingStatus.COMPLETED,
                    currentStep: OnboardingStep.REVIEW,
                }),
            }),
        );
    });

    it('rejects finalization until required business information is completed', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({ steps: [completedStep(OnboardingStep.PREFERENCES)] }) as never,
        );

        await expect(
            service.completeOnboarding(ownerId, {}),
        ).rejects.toBeInstanceOf(BadRequestException);
        expect(finalizer.complete).not.toHaveBeenCalled();
    });

    it('does not allow a required onboarding step to be skipped', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);

        await expect(
            service.skipStep(ownerId, OnboardingStep.BUSINESS),
        ).rejects.toThrow('This onboarding step cannot be skipped');
    });

    it('rejects a later step when required preferences have not been completed', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({ steps: [completedStep(OnboardingStep.BUSINESS)] }) as never,
        );

        await expect(
            service.saveStore(ownerId, { storeTheme: 'minimal' }),
        ).rejects.toThrow('Complete store preferences before continuing');
    });

    it('stores valid CSV rows in session JSON and reports invalid rows as skipped', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );

        const result = await service.importProductsCsv(ownerId, {
            buffer: Buffer.from(
                'name,price,inventory\nValid product,12.5,3\nBroken product,nope,2',
            ),
            originalname: 'products.csv',
            size: 72,
        });

        expect(result).toEqual({ imported: 1, skipped: 1 });
        expect(prismaMock.onboardingSession.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    productDrafts: [
                        expect.objectContaining({
                            source: ProductSource.CSV,
                            name: 'Valid product',
                        }),
                    ],
                }),
            }),
        );
    });

    it('does not create onboarding state for a missing authenticated owner', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        await expect(service.getOnboarding(ownerId)).rejects.toThrow(
            'Authenticated user account was not found',
        );
        expect(prismaMock.onboardingSession.upsert).not.toHaveBeenCalled();
    });

    it('creates or resumes only the authenticated owner session', async () => {
        const current = session();
        prismaMock.onboardingSession.upsert.mockResolvedValue(current as never);

        const result = await service.getOnboarding(ownerId);

        expect(prismaMock.onboardingSession.upsert).toHaveBeenCalledWith({
            where: { ownerId },
            create: { ownerId },
            update: {},
            include: { store: true },
        });
        expect(result.id).toBe(current.id);
    });

    it('rebuilds the full onboarding snapshot from JSON state', async () => {
        const timestamp = '2026-08-10T06:00:00.000Z';
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({
                productDrafts: [
                    {
                        id: 'product_draft_1',
                        source: ProductSource.MANUAL,
                        sourceKey: ONBOARDING_PRODUCT_SOURCE_KEY.MANUAL_FIRST,
                        name: 'Bag',
                        price: 12.5,
                        category: 'Accessories',
                        inventory: 3,
                        imageUrl: null,
                        createdAt: timestamp,
                        updatedAt: timestamp,
                    },
                ],
                paymentDrafts: [
                    {
                        id: 'payment_draft_1',
                        key: PAYMENT_METHOD_KEY.MANUAL,
                        type: PaymentMethodType.MANUAL,
                        providerKey: null,
                        accountReference: null,
                        enabled: true,
                        createdAt: timestamp,
                        updatedAt: timestamp,
                    },
                ],
                invitations: [
                    {
                        id: 'invite_1',
                        email: 'staff@example.com',
                        roleKey: STORE_ROLE_KEY.STAFF,
                        message: null,
                        status: InvitationStatus.PENDING,
                        createdAt: timestamp,
                        updatedAt: timestamp,
                    },
                ],
            }) as never,
        );

        const result = await service.getOnboarding(ownerId);

        expect(result.productDrafts).toEqual([
            expect.objectContaining({ id: 'product_draft_1', name: 'Bag' }),
        ]);
        expect(result.paymentDrafts).toEqual([
            expect.objectContaining({ key: PAYMENT_METHOD_KEY.MANUAL }),
        ]);
        expect(result.invitations).toEqual([
            expect.objectContaining({
                id: 'invite_1',
                roleKey: STORE_ROLE_KEY.STAFF,
            }),
        ]);
        expect(result.steps).toHaveLength(8);
    });

    it('returns preference side effects needed by the partial client cache', async () => {
        const current = session();
        prismaMock.onboardingSession.upsert.mockResolvedValue(current as never);
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );
        prismaMock.onboardingSession.update.mockResolvedValue(
            session({
                offeringType: OfferingType.SERVICES,
                deliveryRequired: false,
            }) as never,
        );

        const result = await service.savePreferences(ownerId, {
            offeringType: OfferingType.SERVICES,
            complete: true,
        });

        expect(result.deliveryRequired).toBe(false);
        expect(result.offeringType).toBe(OfferingType.SERVICES);
        expect('productDrafts' in result).toBe(false);
    });

    it('reuses CSV draft ids across duplicate import retries', async () => {
        const sourceKey = productSourceKey({
            name: 'Bag',
            price: 12.5,
            category: undefined,
            inventory: 3,
            imageUrl: undefined,
        });
        prismaMock.onboardingSession.upsert.mockResolvedValue(
            session({
                productDrafts: [
                    {
                        id: 'product_draft_1',
                        source: ProductSource.CSV,
                        sourceKey,
                        name: 'Bag',
                        price: 12.5,
                        category: null,
                        inventory: 3,
                        imageUrl: null,
                        createdAt: '2026-08-10T06:00:00.000Z',
                        updatedAt: '2026-08-10T06:00:00.000Z',
                    },
                ],
            }) as never,
        );
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );

        await service.importProductsCsv(ownerId, {
            buffer: Buffer.from('name,price,inventory\nBag,12.5,3'),
            originalname: 'products.csv',
            size: 34,
        });

        expect(prismaMock.onboardingSession.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    productDrafts: [
                        expect.objectContaining({ id: 'product_draft_1' }),
                    ],
                }),
            }),
        );
    });

    it('deduplicates identical CSV rows before persisting the draft JSON', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );

        const result = await service.importProductsCsv(ownerId, {
            buffer: Buffer.from(
                'name,price,inventory\nBag,12.5,3\nBag,12.5,3',
            ),
            originalname: 'products.csv',
            size: 48,
        });

        expect(result).toEqual({ imported: 1, skipped: 0 });
    });

    it('returns service validation errors with the request DTO shape', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);

        try {
            await service.saveStore(ownerId, { storeSlug: '---' });
            throw new Error('Expected saveStore to reject');
        } catch (error) {
            expect(error).toBeInstanceOf(BadRequestException);
            expect((error as BadRequestException).getResponse()).toMatchObject({
                message: 'Validation failed',
                errors: {
                    storeSlug: expect.any(String),
                },
            });
        }
    });

    it('persists an optional skip in session JSON and returns only its affected section', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);
        prismaMock.onboardingSession.update.mockImplementation(({ data }) =>
            session({
                ...data,
                currentStep: OnboardingStep.PAYMENTS,
                productSetupMethod: ProductSetupMethod.SKIPPED,
            }) as never,
        );

        const result = await service.skipStep(ownerId, OnboardingStep.PRODUCTS);

        expect(prismaMock.onboardingSession.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    steps: expect.arrayContaining([
                        expect.objectContaining({
                            step: OnboardingStep.PRODUCTS,
                            status: OnboardingStepStatus.SKIPPED,
                        }),
                    ]),
                }),
            }),
        );
        expect(result.currentStep).toBe(OnboardingStep.PAYMENTS);
        expect(result.productSetupMethod).toBe(ProductSetupMethod.SKIPPED);
        expect('invitations' in result).toBe(false);
    });

    it('requires explicit digital/service confirmation before delivery is skipped for product stores', async () => {
        prismaMock.onboardingSession.upsert.mockResolvedValue(session() as never);

        await expect(
            service.skipStep(ownerId, OnboardingStep.DELIVERY, false),
        ).rejects.toThrow(
            'Confirm that the store sells only digital products or services',
        );
    });
});

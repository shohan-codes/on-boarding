import {
    OnboardingStatus,
    OnboardingStep,
    OnboardingStepStatus,
    OfferingType,
    OperatingMode,
    PrismaClient,
} from '@prisma/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPrismaMock } from '@workspace/nestjs/prisma/testing';
import { OnboardingFinalizerService } from './onboarding-finalizer.service';

const prismaMock = createPrismaMock<PrismaClient>();

const ownerId = 'user_1';

function session(overrides: Record<string, unknown> = {}) {
    const now = new Date().toISOString();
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
            {
                step: OnboardingStep.BUSINESS,
                status: OnboardingStepStatus.COMPLETED,
                completedAt: now,
                skippedAt: null,
            },
            {
                step: OnboardingStep.PREFERENCES,
                status: OnboardingStepStatus.COMPLETED,
                completedAt: now,
                skippedAt: null,
            },
        ],
        productDrafts: [],
        paymentDrafts: [],
        invitations: [],
        store: null,
        ...overrides,
    };
}

describe('OnboardingFinalizerService', () => {
    let service: OnboardingFinalizerService;

    beforeEach(() => {
        service = new OnboardingFinalizerService(prismaMock);
    });

    it('returns an existing store without another transaction', async () => {
        const result = await service.complete(
            ownerId,
            session({ store: { id: 'store_1', slug: 'northstar-goods' } }) as never,
            {},
        );

        expect(result).toEqual({
            storeId: 'store_1',
            storeSlug: 'northstar-goods',
            dashboardPath: '/dashboard/store_1',
            completed: true,
        });
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it('provisions the live store and marks onboarding completed in one transaction', async () => {
        prismaMock.store.findUnique.mockResolvedValue(null);
        prismaMock.store.create.mockResolvedValue({
            id: 'store_1',
            slug: 'northstar-goods',
        } as never);
        prismaMock.storeRole.create.mockResolvedValue({ id: 'role_owner' } as never);
        prismaMock.$transaction.mockImplementation(async (callback: unknown) =>
            (callback as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock),
        );

        const result = await service.complete(ownerId, session() as never, {});

        expect(result).toEqual({
            storeId: 'store_1',
            storeSlug: 'northstar-goods',
            dashboardPath: '/dashboard/store_1',
            completed: true,
        });
        expect(prismaMock.storeMembership.create).toHaveBeenCalledWith({
            data: {
                storeId: 'store_1',
                userId: ownerId,
                roleId: 'role_owner',
            },
        });
        expect(prismaMock.subscription.create).toHaveBeenCalled();
        expect(prismaMock.checklistProgress.createMany).toHaveBeenCalled();
        expect(prismaMock.onboardingSession.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: OnboardingStatus.COMPLETED,
                    currentStep: OnboardingStep.REVIEW,
                }),
            }),
        );
    });

    it('treats a concurrent unique store conflict as a successful retry', async () => {
        prismaMock.store.findUnique
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce({
                id: 'store_1',
                slug: 'northstar-goods',
            } as never);
        prismaMock.$transaction.mockRejectedValue({ code: 'P2002' });

        const result = await service.complete(
            ownerId,
            session() as never,
            {},
        );

        expect(result).toEqual({
            storeId: 'store_1',
            storeSlug: 'northstar-goods',
            dashboardPath: '/dashboard/store_1',
            completed: true,
        });
    });
});

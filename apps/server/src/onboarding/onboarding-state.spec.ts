import {
    InvitationStatus,
    OnboardingStep,
    OnboardingStepStatus,
    PaymentMethodType,
    ProductSource,
} from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { PAYMENT_METHOD_KEY, STORE_ROLE_KEY } from './onboarding.constants';
import {
    getStepStatus,
    readInvitations,
    readPaymentDrafts,
    readProductDrafts,
    readSteps,
    setStepState,
    skipStepState,
} from './onboarding-state';

const now = '2026-08-10T06:00:00.000Z';

describe('onboarding JSON state', () => {
    it('reads migrated temporary records without losing ids or status', () => {
        const steps = readSteps([
            {
                step: OnboardingStep.BUSINESS,
                status: OnboardingStepStatus.COMPLETED,
                completedAt: now,
                skippedAt: null,
            },
            {
                step: OnboardingStep.STORE,
                status: OnboardingStepStatus.SKIPPED,
                completedAt: null,
                skippedAt: now,
            },
        ]);
        const products = readProductDrafts([
            {
                id: 'product_draft_1',
                source: ProductSource.CSV,
                sourceKey: 'source_1',
                name: 'Bag',
                price: 12.5,
                category: null,
                inventory: 3,
                imageUrl: null,
                createdAt: now,
                updatedAt: now,
            },
        ]);
        const payments = readPaymentDrafts([
            {
                id: 'payment_draft_1',
                key: PAYMENT_METHOD_KEY.MANUAL,
                type: PaymentMethodType.MANUAL,
                providerKey: null,
                accountReference: null,
                enabled: true,
                createdAt: now,
                updatedAt: now,
            },
        ]);
        const invitations = readInvitations([
            {
                id: 'invite_1',
                email: 'one@example.com',
                roleKey: STORE_ROLE_KEY.STAFF,
                message: null,
                status: InvitationStatus.PENDING,
                createdAt: now,
                updatedAt: now,
            },
            {
                id: 'invite_2',
                email: 'two@example.com',
                roleKey: STORE_ROLE_KEY.MANAGER,
                message: 'Welcome',
                status: InvitationStatus.PENDING,
                createdAt: now,
                updatedAt: now,
            },
        ]);

        expect(getStepStatus(steps, OnboardingStep.BUSINESS)).toBe(
            OnboardingStepStatus.COMPLETED,
        );
        expect(getStepStatus(steps, OnboardingStep.STORE)).toBe(
            OnboardingStepStatus.SKIPPED,
        );
        expect(products[0]?.id).toBe('product_draft_1');
        expect(payments[0]?.id).toBe('payment_draft_1');
        expect(invitations.map((invite) => invite.id)).toEqual([
            'invite_1',
            'invite_2',
        ]);
    });

    it('updates one step without dropping other saved progress', () => {
        const business = setStepState(
            [],
            OnboardingStep.BUSINESS,
            true,
            new Date(now),
        );
        const withStoreSkipped = skipStepState(
            business,
            OnboardingStep.STORE,
            new Date(now),
        );

        expect(withStoreSkipped).toHaveLength(2);
        expect(getStepStatus(withStoreSkipped, OnboardingStep.BUSINESS)).toBe(
            OnboardingStepStatus.COMPLETED,
        );
        expect(getStepStatus(withStoreSkipped, OnboardingStep.STORE)).toBe(
            OnboardingStepStatus.SKIPPED,
        );
    });

    it('rejects malformed persisted JSON instead of silently dropping records', () => {
        expect(() =>
            readProductDrafts([
                {
                    id: 'broken',
                    source: ProductSource.CSV,
                    sourceKey: 'source_1',
                    name: 'Bag',
                    price: '12.5',
                    category: null,
                    inventory: 3,
                    imageUrl: null,
                    createdAt: now,
                    updatedAt: now,
                },
            ]),
        ).toThrow('Invalid persisted onboarding productDrafts');
    });
});

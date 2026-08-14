import { OnboardingStep, OnboardingStepStatus, type Prisma } from '@prisma/client';
import type {
    OnboardingMutationResponse,
    OnboardingResponse,
} from './onboarding.dto';
import { decimalToNumber } from '@workspace/nestjs/prisma';
import {
    ONBOARDING_STEP_ORDER,
    readInvitations,
    readPaymentDrafts,
    readProductDrafts,
    readSteps,
} from './onboarding-state';

export type OnboardingSessionWithStore =
    Prisma.OnboardingSessionGetPayload<{ include: { store: true } }>;

export function toOnboardingResponse(
    session: OnboardingSessionWithStore,
): OnboardingResponse {
    return {
        ...toProgressResponse(session),
        ...toBusinessSection(session),
        ...toPreferencesSection(session),
        ...toStoreSection(session),
        ...toProductsSection(session),
        ...toPaymentsSection(session),
        ...toDeliverySection(session),
        ...toTeamSection(session),
    };
}

export function toBusinessMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toBusinessSection(session) };
}

export function toPreferencesMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return {
        ...toProgressResponse(session),
        ...toPreferencesSection(session),
        deliveryRequired: session.deliveryRequired,
    };
}

export function toStoreMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toStoreSection(session) };
}

export function toProductsMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toProductsSection(session) };
}

export function toPaymentsMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toPaymentsSection(session) };
}

export function toDeliveryMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toDeliverySection(session) };
}

export function toSkipMutationResponse(
    session: OnboardingSessionWithStore,
    step: OnboardingStep,
): OnboardingMutationResponse {
    const progress = toProgressResponse(session);
    if (step === OnboardingStep.PRODUCTS) {
        return { ...progress, ...toProductsSection(session) };
    }
    if (step === OnboardingStep.DELIVERY) {
        return { ...progress, ...toDeliverySection(session) };
    }
    return progress;
}

export function toTeamMutationResponse(
    session: OnboardingSessionWithStore,
): OnboardingMutationResponse {
    return { ...toProgressResponse(session), ...toTeamSection(session) };
}

export function toProgressResponse(session: OnboardingSessionWithStore) {
    const stepMap = new Map(
        readSteps(session.steps).map((step) => [step.step, step]),
    );

    return {
        id: session.id,
        status: session.status,
        currentStep: session.currentStep,
        steps: ONBOARDING_STEP_ORDER.map((step) => {
            const saved = stepMap.get(step);
            return {
                step,
                status: saved?.status ?? OnboardingStepStatus.PENDING,
                completedAt: saved?.completedAt ?? null,
                skippedAt: saved?.skippedAt ?? null,
            };
        }),
        completedAt: session.completedAt?.toISOString() ?? null,
        storeId: session.store?.id ?? null,
        dashboardPath: session.store ? `/dashboard/${session.store.id}` : null,
    };
}

function toBusinessSection(session: OnboardingSessionWithStore) {
    return {
        businessName: session.businessName,
        industry: session.industry,
        businessEmail: session.businessEmail,
        businessPhone: session.businessPhone,
        country: session.country,
        currency: session.currency,
        timeZone: session.timeZone,
    };
}

function toPreferencesSection(session: OnboardingSessionWithStore) {
    return {
        operatingMode: session.operatingMode,
        offeringType: session.offeringType,
        estimatedProductCount: session.estimatedProductCount,
        sellingChannels: session.sellingChannels,
        existingStoreUrl: session.existingStoreUrl,
        primaryGoal: session.primaryGoal,
    };
}

function toStoreSection(session: OnboardingSessionWithStore) {
    return {
        storeSlug: session.storeSlug,
        storeTheme: session.storeTheme,
        logoUrl: session.logoUrl,
        brandColor: session.brandColor,
        storeDescription: session.storeDescription,
    };
}

function toProductsSection(session: OnboardingSessionWithStore) {
    return {
        productSetupMethod: session.productSetupMethod,
        productImportSource: session.productImportSource,
        productImportUrl: session.productImportUrl,
        productDrafts: readProductDrafts(session.productDrafts).map((draft) => ({
            id: draft.id,
            source: draft.source,
            name: draft.name,
            price: draft.price,
            category: draft.category,
            inventory: draft.inventory,
            imageUrl: draft.imageUrl,
        })),
    };
}

function toPaymentsSection(session: OnboardingSessionWithStore) {
    return {
        paymentDrafts: readPaymentDrafts(session.paymentDrafts).map((method) => ({
            key: method.key,
            type: method.type,
            providerKey: method.providerKey,
            accountReference: method.accountReference,
            enabled: method.enabled,
        })),
    };
}

function toDeliverySection(session: OnboardingSessionWithStore) {
    return {
        shippingOrigin: session.shippingOrigin,
        supportedDeliveryAreas: session.supportedDeliveryAreas,
        standardDeliveryCharge: decimalToNumber(session.standardDeliveryCharge),
        freeDeliveryThreshold: decimalToNumber(session.freeDeliveryThreshold),
        localPickup: session.localPickup,
        estimatedDeliveryTime: session.estimatedDeliveryTime,
        deliveryRequired: session.deliveryRequired,
    };
}

function toTeamSection(session: OnboardingSessionWithStore) {
    return {
        invitations: readInvitations(session.invitations).map((invite) => ({
            id: invite.id,
            email: invite.email,
            roleKey: invite.roleKey,
            message: invite.message,
            status: invite.status,
        })),
    };
}

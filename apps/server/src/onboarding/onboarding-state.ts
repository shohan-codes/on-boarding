import {
    InvitationStatus,
    OnboardingStep,
    OnboardingStepStatus,
    PaymentMethodType,
    ProductSource,
    type Prisma,
} from '@prisma/client';
import {
    INVITABLE_STORE_ROLE_KEYS,
    type InvitableStoreRoleKey,
} from './onboarding.constants';

export const ONBOARDING_STEP_ORDER = [
    OnboardingStep.BUSINESS,
    OnboardingStep.PREFERENCES,
    OnboardingStep.STORE,
    OnboardingStep.PRODUCTS,
    OnboardingStep.PAYMENTS,
    OnboardingStep.DELIVERY,
    OnboardingStep.TEAM,
    OnboardingStep.REVIEW,
] as const;

export const OPTIONAL_ONBOARDING_STEPS = new Set<OnboardingStep>([
    OnboardingStep.STORE,
    OnboardingStep.PRODUCTS,
    OnboardingStep.PAYMENTS,
    OnboardingStep.DELIVERY,
    OnboardingStep.TEAM,
]);

export type OnboardingStepState = {
    step: OnboardingStep;
    status: OnboardingStepStatus;
    completedAt: string | null;
    skippedAt: string | null;
};

export type ProductDraftState = {
    id: string;
    source: ProductSource;
    sourceKey: string | null;
    name: string;
    price: number;
    category: string | null;
    inventory: number;
    imageUrl: string | null;
    createdAt: string;
    updatedAt: string;
};

export type PaymentDraftState = {
    id: string;
    key: string;
    type: PaymentMethodType;
    providerKey: string | null;
    accountReference: string | null;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
};

export type InvitationDraftState = {
    id: string;
    email: string;
    roleKey: InvitableStoreRoleKey;
    message: string | null;
    status: InvitationStatus;
    createdAt: string;
    updatedAt: string;
};

export function readSteps(value: Prisma.JsonValue): OnboardingStepState[] {
    return readJsonArray(value, isStepState, 'steps');
}

export function readProductDrafts(
    value: Prisma.JsonValue,
): ProductDraftState[] {
    return readJsonArray(value, isProductDraft, 'productDrafts');
}

export function readPaymentDrafts(
    value: Prisma.JsonValue,
): PaymentDraftState[] {
    return readJsonArray(value, isPaymentDraft, 'paymentDrafts');
}

export function readInvitations(
    value: Prisma.JsonValue,
): InvitationDraftState[] {
    return readJsonArray(value, isInvitationDraft, 'invitations');
}

export function setStepState(
    steps: OnboardingStepState[],
    step: OnboardingStep,
    complete: boolean,
    now = new Date(),
): OnboardingStepState[] {
    const timestamp = now.toISOString();
    const next: OnboardingStepState = {
        step,
        status: complete
            ? OnboardingStepStatus.COMPLETED
            : OnboardingStepStatus.IN_PROGRESS,
        completedAt: complete ? timestamp : null,
        skippedAt: null,
    };

    return replaceStep(steps, next);
}

export function skipStepState(
    steps: OnboardingStepState[],
    step: OnboardingStep,
    now = new Date(),
): OnboardingStepState[] {
    return replaceStep(steps, {
        step,
        status: OnboardingStepStatus.SKIPPED,
        completedAt: null,
        skippedAt: now.toISOString(),
    });
}

export function getStepStatus(
    steps: OnboardingStepState[],
    step: OnboardingStep,
): OnboardingStepStatus {
    return (
        steps.find((item) => item.step === step)?.status ??
        OnboardingStepStatus.PENDING
    );
}

export function nextOnboardingStep(step: OnboardingStep): OnboardingStep {
    const index = ONBOARDING_STEP_ORDER.indexOf(step);
    return (
        ONBOARDING_STEP_ORDER[
            Math.min(index + 1, ONBOARDING_STEP_ORDER.length - 1)
        ] ?? OnboardingStep.REVIEW
    );
}

export function json(value: unknown): Prisma.InputJsonValue {
    return value as Prisma.InputJsonValue;
}

function replaceStep(
    steps: OnboardingStepState[],
    next: OnboardingStepState,
): OnboardingStepState[] {
    const index = steps.findIndex((item) => item.step === next.step);
    if (index < 0) return [...steps, next];
    return steps.map((item, current) => (current === index ? next : item));
}

function readJsonArray<T>(
    value: Prisma.JsonValue,
    isItem: (item: unknown) => item is T,
    field: string,
): T[] {
    if (!Array.isArray(value) || !value.every(isItem)) {
        throw new TypeError(`Invalid persisted onboarding ${field}`);
    }
    return value as T[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStepState(value: unknown): value is OnboardingStepState {
    return (
        isRecord(value) &&
        Object.values(OnboardingStep).includes(value.step as OnboardingStep) &&
        Object.values(OnboardingStepStatus).includes(
            value.status as OnboardingStepStatus,
        ) &&
        isNullableString(value.completedAt) &&
        isNullableString(value.skippedAt)
    );
}

function isProductDraft(value: unknown): value is ProductDraftState {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        Object.values(ProductSource).includes(value.source as ProductSource) &&
        isNullableString(value.sourceKey) &&
        typeof value.name === 'string' &&
        isFiniteNumber(value.price) &&
        isNullableString(value.category) &&
        Number.isInteger(value.inventory) &&
        isNullableString(value.imageUrl) &&
        typeof value.createdAt === 'string' &&
        typeof value.updatedAt === 'string'
    );
}

function isPaymentDraft(value: unknown): value is PaymentDraftState {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        typeof value.key === 'string' &&
        Object.values(PaymentMethodType).includes(
            value.type as PaymentMethodType,
        ) &&
        isNullableString(value.providerKey) &&
        isNullableString(value.accountReference) &&
        typeof value.enabled === 'boolean' &&
        typeof value.createdAt === 'string' &&
        typeof value.updatedAt === 'string'
    );
}

function isInvitationDraft(value: unknown): value is InvitationDraftState {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        typeof value.email === 'string' &&
        INVITABLE_STORE_ROLE_KEYS.includes(
            value.roleKey as InvitableStoreRoleKey,
        ) &&
        isNullableString(value.message) &&
        Object.values(InvitationStatus).includes(
            value.status as InvitationStatus,
        ) &&
        typeof value.createdAt === 'string' &&
        typeof value.updatedAt === 'string'
    );
}

function isNullableString(value: unknown): value is string | null {
    return value === null || typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

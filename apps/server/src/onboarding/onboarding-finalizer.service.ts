import { ConflictException, Injectable } from '@nestjs/common';
import {
    ChecklistKey,
    ChecklistStatus,
    OnboardingStatus,
    OnboardingStep,
    OnboardingStepStatus,
    SubscriptionStatus,
    PrismaClient,
} from '@prisma/client';
import { createHash } from 'node:crypto';
import { isPrismaErrorCode } from '@workspace/nestjs/prisma';
import { addDays } from '@workspace/nestjs/utils';
import type {
    CompleteOnboardingRequest,
    CompleteOnboardingResponse,
} from './onboarding.dto';
import {
    DEFAULT_STORE_SLUG_BASE,
    STORE_PERMISSION,
    STORE_ROLE_DEFINITIONS,
    STORE_ROLE_KEY,
} from './onboarding.constants';
import type { OnboardingSessionWithStore } from './onboarding.mapper';
import {
    OPTIONAL_ONBOARDING_STEPS,
    getStepStatus,
    json,
    readInvitations,
    readPaymentDrafts,
    readProductDrafts,
    readSteps,
    setStepState,
    skipStepState,
} from './onboarding-state';
import { slugify } from '@workspace/nestjs/utils';

const CHECKLIST_KEYS = Object.values(ChecklistKey);

@Injectable()
export class OnboardingFinalizerService {
    constructor(private readonly prisma: PrismaClient) {}

    async complete(
        ownerId: string,
        existing: OnboardingSessionWithStore,
        request: CompleteOnboardingRequest,
    ): Promise<CompleteOnboardingResponse> {
        if (existing.store) return completionResponse(existing.store);

        const slug = await this.resolveUniqueSlug(
            existing.storeSlug ?? existing.businessName ?? DEFAULT_STORE_SLUG_BASE,
            ownerId,
        );
        const trialDays = Number.parseInt(process.env.TRIAL_DAYS ?? '', 10);
        const trialEndsAt =
            Number.isFinite(trialDays) && trialDays > 0
                ? addDays(new Date(), trialDays)
                : null;

        try {
            const store = await this.prisma.$transaction(async (tx) => {
                const createdStore = await tx.store.create({
                    data: {
                        onboardingSessionId: existing.id,
                        ownerId,
                        name: existing.businessName!,
                        slug,
                        industry: existing.industry!,
                        businessEmail: existing.businessEmail!,
                        businessPhone: existing.businessPhone!,
                        country: existing.country!,
                        currency: existing.currency!,
                        timeZone: existing.timeZone!,
                        operatingMode: existing.operatingMode!,
                        offeringType: existing.offeringType!,
                        estimatedProductCount: existing.estimatedProductCount!,
                        sellingChannels: existing.sellingChannels,
                        existingStoreUrl: existing.existingStoreUrl,
                        primaryGoal: existing.primaryGoal!,
                        theme: existing.storeTheme ?? undefined,
                        logoUrl: existing.logoUrl,
                        brandColor: existing.brandColor,
                        description: existing.storeDescription,
                        deliveryRequired: existing.deliveryRequired,
                    },
                });

                const ownerRole = await tx.storeRole.create({
                    data: {
                        storeId: createdStore.id,
                        key: STORE_ROLE_KEY.OWNER,
                        name: 'Owner',
                        permissions: [STORE_PERMISSION.ALL],
                    },
                });
                await tx.storeRole.createMany({
                    data: STORE_ROLE_DEFINITIONS.map((role) => ({
                        storeId: createdStore.id,
                        key: role.key,
                        name: role.name,
                        permissions: [...role.permissions],
                    })),
                });
                await tx.storeMembership.create({
                    data: {
                        storeId: createdStore.id,
                        userId: ownerId,
                        roleId: ownerRole.id,
                    },
                });

                const productDrafts = readProductDrafts(existing.productDrafts);
                if (productDrafts.length > 0) {
                    await tx.product.createMany({
                        data: productDrafts.map((draft) => ({
                            storeId: createdStore.id,
                            source: draft.source,
                            sourceKey: draft.sourceKey,
                            name: draft.name,
                            price: draft.price,
                            currency: existing.currency!,
                            category: draft.category,
                            inventory: draft.inventory,
                            imageUrl: draft.imageUrl,
                        })),
                        skipDuplicates: true,
                    });
                }

                const paymentDrafts = readPaymentDrafts(existing.paymentDrafts);
                if (paymentDrafts.length > 0) {
                    await tx.paymentMethod.createMany({
                        data: paymentDrafts.map((method) => ({
                            storeId: createdStore.id,
                            key: method.key,
                            type: method.type,
                            providerKey: method.providerKey,
                            accountReference: method.accountReference,
                            enabled: method.enabled,
                        })),
                        skipDuplicates: true,
                    });
                }

                const steps = readSteps(existing.steps);
                if (
                    getStepStatus(steps, OnboardingStep.DELIVERY) ===
                        OnboardingStepStatus.COMPLETED &&
                    existing.shippingOrigin &&
                    existing.standardDeliveryCharge != null &&
                    existing.estimatedDeliveryTime
                ) {
                    await tx.deliveryMethod.create({
                        data: {
                            storeId: createdStore.id,
                            shippingOrigin: existing.shippingOrigin,
                            supportedDeliveryAreas:
                                existing.supportedDeliveryAreas,
                            standardDeliveryCharge:
                                existing.standardDeliveryCharge,
                            freeDeliveryThreshold:
                                existing.freeDeliveryThreshold,
                            localPickup: existing.localPickup,
                            estimatedDeliveryTime:
                                existing.estimatedDeliveryTime,
                        },
                    });
                }

                const invitations = readInvitations(existing.invitations);
                if (invitations.length > 0) {
                    await tx.teamInvitation.createMany({
                        data: invitations.map((invite) => ({
                            storeId: createdStore.id,
                            email: invite.email,
                            roleKey: invite.roleKey,
                            message: invite.message,
                            status: invite.status,
                        })),
                        skipDuplicates: true,
                    });
                }

                await tx.subscription.create({
                    data: {
                        storeId: createdStore.id,
                        planKey:
                            request.selectedPlanKey ?? existing.selectedPlanKey,
                        status: SubscriptionStatus.TRIALING,
                        trialEndsAt,
                    },
                });

                await tx.checklistProgress.createMany({
                    data: CHECKLIST_KEYS.map((key) => ({
                        storeId: createdStore.id,
                        key,
                        status: ChecklistStatus.PENDING,
                    })),
                    skipDuplicates: true,
                });

                let completedSteps = steps;
                for (const optionalStep of OPTIONAL_ONBOARDING_STEPS) {
                    const status = getStepStatus(completedSteps, optionalStep);
                    if (
                        status !== OnboardingStepStatus.COMPLETED &&
                        status !== OnboardingStepStatus.SKIPPED
                    ) {
                        completedSteps = skipStepState(
                            completedSteps,
                            optionalStep,
                        );
                    }
                }
                completedSteps = setStepState(
                    completedSteps,
                    OnboardingStep.REVIEW,
                    true,
                );

                await tx.onboardingSession.update({
                    where: { id: existing.id },
                    data: {
                        status: OnboardingStatus.COMPLETED,
                        currentStep: OnboardingStep.REVIEW,
                        selectedPlanKey:
                            request.selectedPlanKey ?? existing.selectedPlanKey,
                        completedAt: new Date(),
                        storeSlug: slug,
                        steps: json(completedSteps),
                    },
                });

                return createdStore;
            });

            return completionResponse(store);
        } catch (error) {
            if (isPrismaErrorCode(error, 'P2002')) {
                const concurrentStore = await this.prisma.store.findUnique({
                    where: { onboardingSessionId: existing.id },
                    select: { id: true, slug: true },
                });
                if (concurrentStore) return completionResponse(concurrentStore);
            }
            throw error;
        }
    }

    private async resolveUniqueSlug(value: string, ownerId: string) {
        const base = slugify(value, 63) || DEFAULT_STORE_SLUG_BASE;
        const suffix = createHash('sha256').update(ownerId).digest('hex');
        const candidates = [
            base,
            `${base}-${suffix.slice(0, 6)}`,
            `${base}-${suffix.slice(0, 10)}`,
        ];

        for (const candidate of candidates) {
            const existing = await this.prisma.store.findUnique({
                where: { slug: candidate },
                select: { id: true },
            });
            if (!existing) return candidate;
        }

        throw new ConflictException('Unable to allocate a unique store URL');
    }
}

function completionResponse(store: { id: string; slug: string }) {
    return {
        storeId: store.id,
        storeSlug: store.slug,
        dashboardPath: `/dashboard/${store.id}`,
        completed: true,
    };
}

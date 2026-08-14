import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import {
    ChecklistKey,
    ChecklistStatus,
    OnboardingStep,
    OnboardingStepStatus,
    Prisma,
    PrismaClient,
} from '@prisma/client';
import { DashboardResponse, UpdateChecklistRequest } from './dashboard.dto';
import { readSteps } from '@/onboarding/onboarding-state';

const CHECKLIST_META: Record<
    ChecklistKey,
    { label: string; description: string; href: string }
> = {
    ADD_PRODUCTS: {
        label: 'Add products',
        description: 'Add at least one active product to your catalog.',
        href: '/settings/products',
    },
    CONFIGURE_PAYMENTS: {
        label: 'Configure payments',
        description: 'Enable at least one usable payment method.',
        href: '/settings/payments',
    },
    CONFIGURE_DELIVERY: {
        label: 'Configure delivery',
        description:
            'Add a valid delivery method when physical delivery is required.',
        href: '/settings/delivery',
    },
    CUSTOMIZE_STOREFRONT: {
        label: 'Customize storefront',
        description: 'Review your storefront branding or theme.',
        href: '/settings/storefront',
    },
    CONNECT_CUSTOM_DOMAIN: {
        label: 'Connect custom domain',
        description: 'Connect a domain or intentionally defer this task.',
        href: '/settings/domain',
    },
    CONFIGURE_TAXES: {
        label: 'Configure taxes',
        description: 'Review the tax behavior that applies to your business.',
        href: '/settings/taxes',
    },
    INVITE_TEAM_MEMBERS: {
        label: 'Invite team members',
        description: 'Send a team invitation or dismiss this task.',
        href: '/settings/team',
    },
    PLACE_TEST_ORDER: {
        label: 'Place a test order',
        description: 'Complete one successful test order before launch.',
        href: '/settings/test-order',
    },
    PUBLISH_STORE: {
        label: 'Publish store',
        description: 'Make your storefront publicly available.',
        href: '/settings/publish',
    },
};

type StoreForDashboard = Prisma.StoreGetPayload<{
    include: {
        products: { select: { id: true } };
        paymentMethods: { select: { id: true } };
        deliveryMethod: true;
        invitations: { select: { id: true } };
        subscription: true;
        checklist: true;
        testOrder: true;
        onboardingSession: true;
    };
}>;

@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaClient) {}

    async getDashboard(
        ownerId: string,
        storeId: string,
    ): Promise<DashboardResponse> {
        const store = await this.getOwnedStore(ownerId, storeId);
        return this.toDashboard(store);
    }

    async updateChecklist(
        ownerId: string,
        storeId: string,
        key: ChecklistKey,
        request: UpdateChecklistRequest,
    ): Promise<DashboardResponse> {
        const store = await this.getOwnedStore(ownerId, storeId);
        this.assertManualChecklistUpdate(key, request);

        await this.prisma.$transaction(async (tx) => {
            const now = new Date();
            await tx.checklistProgress.upsert({
                where: { storeId_key: { storeId, key } },
                create: {
                    storeId,
                    key,
                    status: request.status,
                    completedAt:
                        request.status === ChecklistStatus.COMPLETED
                            ? now
                            : null,
                    dismissedAt:
                        request.status === ChecklistStatus.DISMISSED
                            ? now
                            : null,
                },
                update: {
                    status: request.status,
                    completedAt:
                        request.status === ChecklistStatus.COMPLETED
                            ? now
                            : null,
                    dismissedAt:
                        request.status === ChecklistStatus.DISMISSED
                            ? now
                            : null,
                },
            });

            if (key === ChecklistKey.CONNECT_CUSTOM_DOMAIN) {
                await tx.store.update({
                    where: { id: storeId },
                    data: {
                        customDomain:
                            request.status === ChecklistStatus.COMPLETED
                                ? request.customDomain
                                : store.customDomain,
                        domainDeferred:
                            request.status === ChecklistStatus.DISMISSED,
                    },
                });
            }

            if (key === ChecklistKey.CONFIGURE_TAXES) {
                await tx.store.update({
                    where: { id: storeId },
                    data: {
                        taxesReviewed:
                            request.status === ChecklistStatus.COMPLETED,
                    },
                });
            }
        });

        return this.getDashboard(ownerId, storeId);
    }

    async completeTestOrder(
        ownerId: string,
        storeId: string,
    ): Promise<DashboardResponse> {
        const store = await this.getOwnedStore(ownerId, storeId);
        this.assertCoreOrderReadiness(store);

        await this.prisma.testOrder.upsert({
            where: { storeId },
            create: {
                storeId,
                currency: store.currency,
                total: 0,
            },
            update: {
                currency: store.currency,
                total: 0,
                completedAt: new Date(),
            },
        });

        return this.getDashboard(ownerId, storeId);
    }

    async publishStore(
        ownerId: string,
        storeId: string,
    ): Promise<DashboardResponse> {
        const store = await this.getOwnedStore(ownerId, storeId);
        this.assertCoreOrderReadiness(store);

        if (!store.testOrder) {
            throw new BadRequestException(
                'Complete a successful test order before publishing the store',
            );
        }

        if (!store.publishedAt) {
            await this.prisma.store.update({
                where: { id: storeId },
                data: { publishedAt: new Date() },
            });
        }

        return this.getDashboard(ownerId, storeId);
    }

    private async getOwnedStore(
        ownerId: string,
        storeId: string,
    ): Promise<StoreForDashboard> {
        const store = await this.prisma.store.findFirst({
            where: { id: storeId, ownerId },
            include: {
                products: { where: { active: true }, select: { id: true } },
                paymentMethods: {
                    where: { enabled: true },
                    select: { id: true },
                },
                deliveryMethod: true,
                invitations: { select: { id: true } },
                subscription: true,
                checklist: true,
                testOrder: true,
                onboardingSession: true,
            },
        });

        if (!store) {
            throw new NotFoundException('Store was not found');
        }

        return store;
    }

    private assertManualChecklistUpdate(
        key: ChecklistKey,
        request: UpdateChecklistRequest,
    ) {
        const manual = new Set<ChecklistKey>([
            ChecklistKey.CONNECT_CUSTOM_DOMAIN,
            ChecklistKey.CONFIGURE_TAXES,
            ChecklistKey.INVITE_TEAM_MEMBERS,
        ]);

        if (!manual.has(key)) {
            throw new BadRequestException(
                'This checklist item is derived from store configuration',
            );
        }

        if (
            key === ChecklistKey.CONNECT_CUSTOM_DOMAIN &&
            request.status === ChecklistStatus.COMPLETED &&
            !request.customDomain
        ) {
            throw new BadRequestException(
                'A custom domain URL is required to complete this item',
            );
        }

        if (
            key === ChecklistKey.INVITE_TEAM_MEMBERS &&
            request.status === ChecklistStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Team invitation completion is derived from saved invitations',
            );
        }
        const dismissible: ChecklistKey[] = [
            ChecklistKey.CONNECT_CUSTOM_DOMAIN,
            ChecklistKey.INVITE_TEAM_MEMBERS,
        ];

        if (
            request.status === ChecklistStatus.DISMISSED &&
            !dismissible.includes(key)
        ) {
            throw new BadRequestException(
                'This checklist item cannot be dismissed',
            );
        }
    }

    private assertCoreOrderReadiness(store: StoreForDashboard) {

        if (store.products.length === 0) {
            throw new BadRequestException(
                'Add at least one active product before continuing',
            );
        }

        if (store.paymentMethods.length === 0) {
            throw new BadRequestException(
                'Configure a usable payment method before continuing',
            );
        }

        if (store.deliveryRequired && !store.deliveryMethod?.enabled) {
            throw new BadRequestException(
                'Configure delivery before continuing',
            );
        }
    }

    private toDashboard(store: StoreForDashboard): DashboardResponse {
        const stored = new Map(
            store.checklist.map((item) => [item.key, item.status]),
        );
        const storefrontStep = readSteps(store.onboardingSession.steps).find(
            (step) => step.step === OnboardingStep.STORE,
        );
        const deliveryNeeded = store.deliveryRequired;

        const derived: Partial<Record<ChecklistKey, ChecklistStatus>> = {
            ADD_PRODUCTS:
                store.products.length > 0
                    ? ChecklistStatus.COMPLETED
                    : ChecklistStatus.PENDING,
            CONFIGURE_PAYMENTS:
                store.paymentMethods.length > 0
                    ? ChecklistStatus.COMPLETED
                    : ChecklistStatus.PENDING,
            CONFIGURE_DELIVERY:
                !deliveryNeeded || store.deliveryMethod?.enabled
                    ? ChecklistStatus.COMPLETED
                    : ChecklistStatus.PENDING,
            CUSTOMIZE_STOREFRONT:
                storefrontStep?.status === OnboardingStepStatus.COMPLETED
                    ? ChecklistStatus.COMPLETED
                    : ChecklistStatus.PENDING,
            CONNECT_CUSTOM_DOMAIN: store.customDomain
                ? ChecklistStatus.COMPLETED
                : store.domainDeferred
                  ? ChecklistStatus.DISMISSED
                  : (stored.get(ChecklistKey.CONNECT_CUSTOM_DOMAIN) ??
                    ChecklistStatus.PENDING),
            CONFIGURE_TAXES: store.taxesReviewed
                ? ChecklistStatus.COMPLETED
                : (stored.get(ChecklistKey.CONFIGURE_TAXES) ??
                  ChecklistStatus.PENDING),
            INVITE_TEAM_MEMBERS:
                store.invitations.length > 0
                    ? ChecklistStatus.COMPLETED
                    : (stored.get(ChecklistKey.INVITE_TEAM_MEMBERS) ??
                      ChecklistStatus.PENDING),
            PLACE_TEST_ORDER: store.testOrder
                ? ChecklistStatus.COMPLETED
                : ChecklistStatus.PENDING,
            PUBLISH_STORE: store.publishedAt
                ? ChecklistStatus.COMPLETED
                : (stored.get(ChecklistKey.PUBLISH_STORE) ??
                  ChecklistStatus.PENDING),
        };

        const checklist = Object.values(ChecklistKey).map((key) => ({
            key,
            ...CHECKLIST_META[key],
            status: derived[key] ?? ChecklistStatus.PENDING,
        }));
        const completedItems = checklist.filter(
            (item) =>
                item.status === ChecklistStatus.COMPLETED ||
                item.status === ChecklistStatus.DISMISSED,
        ).length;
        const readyToProcessPaidOrders = store.paymentMethods.length > 0;
        const coreOrderSetupReady =
            store.products.length > 0 &&
            readyToProcessPaidOrders &&
            (!deliveryNeeded || Boolean(store.deliveryMethod?.enabled));
        const readyToPublish = coreOrderSetupReady && Boolean(store.testOrder);

        return {
            store: {
                id: store.id,
                name: store.name,
                slug: store.slug,
                currency: store.currency,
                trialPlan:
                    store.subscription?.planKey ??
                    store.onboardingSession.selectedPlanKey,
                trialEndsAt:
                    store.subscription?.trialEndsAt?.toISOString() ?? null,
            },
            checklist,
            completedItems,
            totalItems: checklist.length,
            readyToProcessPaidOrders,
            readyToPublish,
        };
    }
}

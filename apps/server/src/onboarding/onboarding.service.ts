import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import {
    InvitationStatus,
    OnboardingStatus,
    OnboardingStep,
    OnboardingStepStatus,
    OfferingType,
    Prisma,
    PrismaClient,
    ProductSetupMethod,
    ProductSource,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { ValidationException } from '@workspace/nestjs/http';
import type { ValidationErrorTree } from '@workspace/nestjs/utils';
import {
    AvailablePaymentMethodResponse,
    CompleteOnboardingRequest,
    CompleteOnboardingResponse,
    CsvImportResponse,
    OnboardingResponse,
    SaveBusinessRequest,
    SaveDeliveryRequest,
    SavePaymentsRequest,
    SavePreferencesRequest,
    SaveProductSetupRequest,
    SaveStoreRequest,
    SaveTeamRequest,
} from './onboarding.dto';
import {
    MAX_PRODUCT_CSV_BYTES,
    ONBOARDING_PRODUCT_SOURCE_KEY,
    PAYMENT_OPTIONS,
} from './onboarding.constants';
import { OnboardingFinalizerService } from './onboarding-finalizer.service';
import {
    type OnboardingSessionWithStore,
    toBusinessMutationResponse,
    toDeliveryMutationResponse,
    toOnboardingResponse,
    toPaymentsMutationResponse,
    toPreferencesMutationResponse,
    toProductsMutationResponse,
    toStoreMutationResponse,
    toSkipMutationResponse,
    toTeamMutationResponse,
} from './onboarding.mapper';
import {
    ProductCsvError,
    parseProductCsv,
    productSourceKey,
} from './onboarding-product-import';
import {
    OPTIONAL_ONBOARDING_STEPS,
    getStepStatus,
    json,
    nextOnboardingStep,
    readInvitations,
    readPaymentDrafts,
    readProductDrafts,
    readSteps,
    setStepState,
    skipStepState,
    type InvitationDraftState,
    type PaymentDraftState,
    type ProductDraftState,
} from './onboarding-state';
import { decimalToNumber } from '@workspace/nestjs/prisma';
import { slugify } from '@workspace/nestjs/utils';

@Injectable()
export class OnboardingService {
    constructor(
        private readonly prisma: PrismaClient,
        private readonly finalizer: OnboardingFinalizerService,
    ) {}

    async getOnboarding(ownerId: string): Promise<OnboardingResponse> {
        return toOnboardingResponse(await this.getOrCreateSession(ownerId));
    }

    async saveBusiness(ownerId: string, request: SaveBusinessRequest) {
        const session = await this.getOrCreateSession(ownerId);
        const complete = request.complete !== false;
        const merged = {
            businessName: request.businessName ?? session.businessName,
            industry: request.industry ?? session.industry,
            businessEmail: request.businessEmail ?? session.businessEmail,
            businessPhone: request.businessPhone ?? session.businessPhone,
            country: request.country?.toUpperCase() ?? session.country,
            currency: request.currency?.toUpperCase() ?? session.currency,
            timeZone: request.timeZone ?? session.timeZone,
        };

        if (complete) {
            this.assertRequired(merged);
        }

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    ...pickDefined({
                        businessName: request.businessName?.trim(),
                        industry: request.industry?.trim(),
                        businessEmail: request.businessEmail
                            ?.trim()
                            .toLowerCase(),
                        businessPhone: request.businessPhone?.trim(),
                        country: request.country?.toUpperCase(),
                        currency: request.currency?.toUpperCase(),
                        timeZone: request.timeZone?.trim(),
                    }),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.BUSINESS,
                        complete,
                    ),
                },
            });

            if (session.store) {
                await tx.store.update({
                    where: { id: session.store.id },
                    data: pickDefined({
                        name: request.businessName?.trim(),
                        industry: request.industry?.trim(),
                        businessEmail: request.businessEmail
                            ?.trim()
                            .toLowerCase(),
                        businessPhone: request.businessPhone?.trim(),
                        country: request.country?.toUpperCase(),
                        currency: request.currency?.toUpperCase(),
                        timeZone: request.timeZone?.trim(),
                    }),
                });

                if (request.currency) {
                    await tx.product.updateMany({
                        where: { storeId: session.store.id },
                        data: { currency: request.currency.toUpperCase() },
                    });
                }
            }
            return { ...updated, store: session.store };
        });

        return toBusinessMutationResponse(updatedSession);
    }

    async savePreferences(ownerId: string, request: SavePreferencesRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.PREFERENCES);
        const complete = request.complete !== false;
        const deliveryRequired =
            request.offeringType == null
                ? session.deliveryRequired
                : request.offeringType !== OfferingType.SERVICES;
        const merged = {
            operatingMode: request.operatingMode ?? session.operatingMode,
            offeringType: request.offeringType ?? session.offeringType,
            estimatedProductCount:
                request.estimatedProductCount ?? session.estimatedProductCount,
            primaryGoal: request.primaryGoal ?? session.primaryGoal,
        };

        if (complete) {
            this.assertRequired(merged);
        }

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    ...pickDefined({
                        operatingMode: request.operatingMode,
                        offeringType: request.offeringType,
                        estimatedProductCount: request.estimatedProductCount,
                        sellingChannels: request.sellingChannels,
                        existingStoreUrl: request.existingStoreUrl?.trim(),
                        primaryGoal: request.primaryGoal?.trim(),
                        deliveryRequired,
                    }),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.PREFERENCES,
                        complete,
                    ),
                },
            });

            if (session.store) {
                await tx.store.update({
                    where: { id: session.store.id },
                    data: pickDefined({
                        operatingMode: request.operatingMode,
                        offeringType: request.offeringType,
                        estimatedProductCount: request.estimatedProductCount,
                        sellingChannels: request.sellingChannels,
                        existingStoreUrl: request.existingStoreUrl?.trim(),
                        primaryGoal: request.primaryGoal?.trim(),
                        deliveryRequired,
                    }),
                });

                if (!deliveryRequired) {
                    await tx.deliveryMethod.updateMany({
                        where: { storeId: session.store.id },
                        data: { enabled: false },
                    });
                }
            }
            return { ...updated, store: session.store };
        });

        return toPreferencesMutationResponse(updatedSession);
    }

    async saveStore(ownerId: string, request: SaveStoreRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.STORE);
        const complete = request.complete !== false;
        const slug = request.storeSlug
            ? slugify(request.storeSlug, 63)
            : undefined;

        if (request.storeSlug && !slug) {
            this.validationError({
                storeSlug: 'Store URL must contain letters or numbers',
            });
        }
        if (slug) await this.assertSlugAvailable(slug, session.store?.id);

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    ...pickDefined({
                        storeSlug: slug,
                        storeTheme: request.storeTheme?.trim(),
                        logoUrl: request.logoUrl?.trim(),
                        brandColor: request.brandColor,
                        storeDescription: request.storeDescription?.trim(),
                    }),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.STORE,
                        complete,
                    ),
                },
            });

            if (session.store) {
                await tx.store.update({
                    where: { id: session.store.id },
                    data: pickDefined({
                        slug,
                        theme: request.storeTheme?.trim(),
                        logoUrl: request.logoUrl?.trim(),
                        brandColor: request.brandColor,
                        description: request.storeDescription?.trim(),
                    }),
                });
            }
            return { ...updated, store: session.store };
        });

        return toStoreMutationResponse(updatedSession);
    }

    async saveProductSetup(ownerId: string, request: SaveProductSetupRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.PRODUCTS);
        const complete = request.complete !== false;
        let productDrafts = readProductDrafts(session.productDrafts);

        if (
            request.setupMethod === ProductSetupMethod.CSV &&
            complete &&
            !productDrafts.some((draft) => draft.source === ProductSource.CSV)
        ) {
            throw new BadRequestException(
                'Import a CSV file before completing this step',
            );
        }
        if (
            request.setupMethod === ProductSetupMethod.MANUAL &&
            request.manualProduct
        ) {
            const now = new Date().toISOString();
            const existingManual = productDrafts.find(
                (draft) => draft.source === ProductSource.MANUAL,
            );
            productDrafts = productDrafts.filter(
                (draft) => draft.source !== ProductSource.MANUAL,
            );
            productDrafts.push({
                ...persistedIdentity(existingManual, now),
                source: ProductSource.MANUAL,
                sourceKey: ONBOARDING_PRODUCT_SOURCE_KEY.MANUAL_FIRST,
                name: request.manualProduct.name.trim(),
                price: request.manualProduct.price,
                category: request.manualProduct.category?.trim() ?? null,
                inventory: request.manualProduct.inventory,
                imageUrl: request.manualProduct.imageUrl?.trim() ?? null,
            });
        }

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    productSetupMethod: request.setupMethod,
                    productImportSource: request.platformName?.trim(),
                    productImportUrl: request.platformStoreUrl?.trim(),
                    productDrafts: json(productDrafts),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.PRODUCTS,
                        complete,
                    ),
                },
            });

            if (
                session.store &&
                request.setupMethod === ProductSetupMethod.MANUAL &&
                request.manualProduct
            ) {
                await tx.product.deleteMany({
                    where: {
                        storeId: session.store.id,
                        source: ProductSource.MANUAL,
                    },
                });
                await tx.product.create({
                    data: {
                        storeId: session.store.id,
                        source: ProductSource.MANUAL,
                        sourceKey: ONBOARDING_PRODUCT_SOURCE_KEY.MANUAL_FIRST,
                        name: request.manualProduct.name.trim(),
                        price: request.manualProduct.price,
                        currency: session.currency ?? session.store.currency,
                        category: request.manualProduct.category?.trim(),
                        inventory: request.manualProduct.inventory,
                        imageUrl: request.manualProduct.imageUrl?.trim(),
                    },
                });
            }
            return { ...updated, store: session.store };
        });

        return toProductsMutationResponse(updatedSession);
    }

    async importProductsCsv(
        ownerId: string,
        file: { buffer: Buffer; originalname: string; size: number },
    ): Promise<CsvImportResponse> {
        if (!file?.buffer?.length) {
            this.validationError({ file: 'CSV file is required' });
        }
        if (file.size > MAX_PRODUCT_CSV_BYTES) {
            this.validationError({ file: 'CSV file must be 2 MB or smaller' });
        }

        let parsed: ReturnType<typeof parseProductCsv>;
        try {
            parsed = parseProductCsv(file.buffer.toString('utf8'));
        } catch (error) {
            if (error instanceof ProductCsvError) {
                throw new BadRequestException(error.message);
            }
            throw error;
        }
        const { rows, skipped } = parsed;
        if (rows.length === 0) {
            throw new BadRequestException(
                'CSV did not contain any valid product rows',
            );
        }

        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.PRODUCTS);
        const now = new Date().toISOString();
        const existingDrafts = readProductDrafts(session.productDrafts);
        const existingCsvBySourceKey = new Map(
            existingDrafts
                .filter(
                    (draft) =>
                        draft.source === ProductSource.CSV && draft.sourceKey,
                )
                .map((draft) => [draft.sourceKey!, draft]),
        );
        const csvDrafts: ProductDraftState[] = dedupeBySourceKey(
            rows.map((row) => {
                const sourceKey = productSourceKey(row);
                return {
                    ...persistedIdentity(
                        existingCsvBySourceKey.get(sourceKey),
                        now,
                    ),
                    source: ProductSource.CSV,
                    sourceKey,
                    name: row.name,
                    price: row.price,
                    category: row.category ?? null,
                    inventory: row.inventory,
                    imageUrl: row.imageUrl ?? null,
                };
            }),
        );
        const productDrafts = [
            ...existingDrafts.filter(
                (draft) => draft.source !== ProductSource.CSV,
            ),
            ...csvDrafts,
        ];

        await this.prisma.$transaction(async (tx) => {
            await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    productDrafts: json(productDrafts),
                    productSetupMethod: ProductSetupMethod.CSV,
                    productImportSource: file.originalname,
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.PRODUCTS,
                        true,
                    ),
                },
            });

            if (session.store) {
                await tx.product.deleteMany({
                    where: {
                        storeId: session.store.id,
                        source: ProductSource.CSV,
                    },
                });
                await tx.product.createMany({
                    data: csvDrafts.map((row) => ({
                        storeId: session.store!.id,
                        source: row.source,
                        sourceKey: row.sourceKey,
                        name: row.name,
                        price: row.price,
                        currency: session.currency ?? session.store!.currency,
                        category: row.category,
                        inventory: row.inventory,
                        imageUrl: row.imageUrl,
                    })),
                    skipDuplicates: true,
                });
            }
        });

        return { imported: csvDrafts.length, skipped };
    }

    getAvailablePaymentMethods(): AvailablePaymentMethodResponse[] {
        return PAYMENT_OPTIONS;
    }

    async savePayments(ownerId: string, request: SavePaymentsRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.PAYMENTS);
        const complete = request.complete !== false;
        const unique = new Map(
            request.paymentMethods.map((method) => [method.key, method]),
        );
        const methods = [...unique.values()];
        const now = new Date().toISOString();
        const existingByKey = new Map(
            readPaymentDrafts(session.paymentDrafts).map((draft) => [
                draft.key,
                draft,
            ]),
        );
        const paymentDrafts: PaymentDraftState[] = methods.map((method) => ({
            ...persistedIdentity(existingByKey.get(method.key), now),
            key: method.key,
            type: method.type,
            providerKey: method.providerKey?.trim().toLowerCase() ?? null,
            accountReference: method.accountReference?.trim() ?? null,
            enabled: method.enabled,
        }));

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    paymentDrafts: json(paymentDrafts),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.PAYMENTS,
                        complete,
                    ),
                },
            });

            if (session.store) {
                await tx.paymentMethod.deleteMany({
                    where: { storeId: session.store.id },
                });
                if (methods.length > 0) {
                    await tx.paymentMethod.createMany({
                        data: paymentDrafts.map((method) => ({
                            storeId: session.store!.id,
                            key: method.key,
                            type: method.type,
                            providerKey: method.providerKey,
                            accountReference: method.accountReference,
                            enabled: method.enabled,
                        })),
                    });
                }
            }
            return { ...updated, store: session.store };
        });

        return toPaymentsMutationResponse(updatedSession);
    }

    async saveDelivery(ownerId: string, request: SaveDeliveryRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.DELIVERY);
        const complete = request.complete !== false;
        const merged = {
            shippingOrigin: request.shippingOrigin ?? session.shippingOrigin,
            supportedDeliveryAreas:
                request.supportedDeliveryAreas ?? session.supportedDeliveryAreas,
            standardDeliveryCharge:
                request.standardDeliveryCharge ??
                decimalToNumber(session.standardDeliveryCharge),
            estimatedDeliveryTime:
                request.estimatedDeliveryTime ?? session.estimatedDeliveryTime,
        };

        if (complete) {
            this.assertRequired(merged);
        }

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    ...pickDefined({
                        shippingOrigin: request.shippingOrigin?.trim(),
                        supportedDeliveryAreas: request.supportedDeliveryAreas,
                        standardDeliveryCharge: request.standardDeliveryCharge,
                        freeDeliveryThreshold: request.freeDeliveryThreshold,
                        localPickup: request.localPickup,
                        estimatedDeliveryTime:
                            request.estimatedDeliveryTime?.trim(),
                        deliveryRequired: true,
                    }),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.DELIVERY,
                        complete,
                    ),
                },
            });

            if (session.store && complete) {
                await tx.store.update({
                    where: { id: session.store.id },
                    data: { deliveryRequired: true },
                });
                await tx.deliveryMethod.upsert({
                    where: { storeId: session.store.id },
                    create: {
                        storeId: session.store.id,
                        shippingOrigin: merged.shippingOrigin!,
                        supportedDeliveryAreas: merged.supportedDeliveryAreas,
                        standardDeliveryCharge: merged.standardDeliveryCharge!,
                        freeDeliveryThreshold:
                            request.freeDeliveryThreshold ??
                            decimalToNumber(session.freeDeliveryThreshold),
                        localPickup: request.localPickup ?? session.localPickup,
                        estimatedDeliveryTime: merged.estimatedDeliveryTime!,
                    },
                    update: {
                        shippingOrigin: merged.shippingOrigin!,
                        supportedDeliveryAreas: merged.supportedDeliveryAreas,
                        standardDeliveryCharge: merged.standardDeliveryCharge!,
                        freeDeliveryThreshold:
                            request.freeDeliveryThreshold ??
                            decimalToNumber(session.freeDeliveryThreshold),
                        localPickup: request.localPickup ?? session.localPickup,
                        estimatedDeliveryTime: merged.estimatedDeliveryTime!,
                        enabled: true,
                    },
                });
            }
            return { ...updated, store: session.store };
        });

        return toDeliveryMutationResponse(updatedSession);
    }

    async saveTeam(ownerId: string, request: SaveTeamRequest) {
        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, OnboardingStep.TEAM);
        const complete = request.complete !== false;
        const uniqueInvitations = new Map(
            request.invitations.map((invite) => [
                invite.email.trim().toLowerCase(),
                invite,
            ]),
        );
        const now = new Date().toISOString();
        const existingByEmail = new Map(
            readInvitations(session.invitations).map((invite) => [
                invite.email,
                invite,
            ]),
        );
        const invitations: InvitationDraftState[] = [
            ...uniqueInvitations.entries(),
        ].map(([email, invite]) => ({
            ...persistedIdentity(existingByEmail.get(email), now),
            email,
            roleKey: invite.roleKey,
            message: invite.message?.trim() ?? null,
            status: InvitationStatus.PENDING,
        }));

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    invitations: json(invitations),
                    ...this.stepProgressData(
                        session,
                        OnboardingStep.TEAM,
                        complete,
                    ),
                },
            });

            if (session.store) {
                await tx.teamInvitation.deleteMany({
                    where: { storeId: session.store.id },
                });
                if (invitations.length > 0) {
                    await tx.teamInvitation.createMany({
                        data: invitations.map((invite) => ({
                            storeId: session.store!.id,
                            email: invite.email,
                            roleKey: invite.roleKey,
                            message: invite.message,
                            status: invite.status,
                        })),
                    });
                }
            }
            return { ...updated, store: session.store };
        });

        return toTeamMutationResponse(updatedSession);
    }

    async skipStep(
        ownerId: string,
        step: OnboardingStep,
        confirmNoPhysicalDelivery = false,
    ) {
        if (!OPTIONAL_ONBOARDING_STEPS.has(step)) {
            throw new BadRequestException(
                'This onboarding step cannot be skipped',
            );
        }

        const session = await this.getOrCreateSession(ownerId);
        this.assertPriorRequiredSteps(session, step);

        if (
            step === OnboardingStep.DELIVERY &&
            session.offeringType !== OfferingType.SERVICES &&
            !confirmNoPhysicalDelivery
        ) {
            throw new BadRequestException(
                'Confirm that the store sells only digital products or services before skipping delivery',
            );
        }

        const updatedSession = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.onboardingSession.update({
                where: { id: session.id },
                data: {
                    status: session.store
                        ? OnboardingStatus.COMPLETED
                        : OnboardingStatus.IN_PROGRESS,
                    currentStep: session.store
                        ? OnboardingStep.REVIEW
                        : nextOnboardingStep(step),
                    steps: json(skipStepState(readSteps(session.steps), step)),
                    ...(step === OnboardingStep.PRODUCTS
                        ? { productSetupMethod: ProductSetupMethod.SKIPPED }
                        : {}),
                    ...(step === OnboardingStep.DELIVERY
                        ? { deliveryRequired: false }
                        : {}),
                },
            });

            if (step === OnboardingStep.DELIVERY && session.store) {
                await tx.store.update({
                    where: { id: session.store.id },
                    data: { deliveryRequired: false },
                });
                await tx.deliveryMethod.updateMany({
                    where: { storeId: session.store.id },
                    data: { enabled: false },
                });
            }
            return { ...updated, store: session.store };
        });

        return toSkipMutationResponse(updatedSession, step);
    }

    async completeOnboarding(
        ownerId: string,
        request: CompleteOnboardingRequest,
    ): Promise<CompleteOnboardingResponse> {
        const session = await this.getOrCreateSession(ownerId);
        this.assertCompletionReady(session);
        return this.finalizer.complete(ownerId, session, request);
    }

    private async getOrCreateSession(
        ownerId: string,
    ): Promise<OnboardingSessionWithStore> {
        const owner = await this.prisma.user.findUnique({
            where: { id: ownerId },
            select: { id: true },
        });
        if (!owner) {
            throw new NotFoundException(
                'Authenticated user account was not found',
            );
        }

        return this.prisma.onboardingSession.upsert({
            where: { ownerId },
            create: { ownerId },
            update: {},
            include: { store: true },
        });
    }

    private stepProgressData(
        session: OnboardingSessionWithStore,
        step: OnboardingStep,
        complete: boolean,
    ) {
        const preserveCompleted = Boolean(session.store);
        return {
            status: preserveCompleted
                ? OnboardingStatus.COMPLETED
                : OnboardingStatus.IN_PROGRESS,
            currentStep: preserveCompleted
                ? OnboardingStep.REVIEW
                : complete
                  ? nextOnboardingStep(step)
                  : step,
            steps: json(setStepState(readSteps(session.steps), step, complete)),
        } satisfies Prisma.OnboardingSessionUpdateInput;
    }

    private assertRequired(value: Record<string, unknown>) {
        const missing = Object.entries(value)
            .filter(([, current]) => isMissingRequiredValue(current))
            .map(([field]) => field);
        if (missing.length === 0) return;

        this.validationError(
            Object.fromEntries(
                missing.map((field) => [field, `${field} is required`]),
            ),
        );
    }

    private validationError(errors: ValidationErrorTree): never {
        throw new ValidationException(errors);
    }

    private assertPriorRequiredSteps(
        session: OnboardingSessionWithStore,
        step: OnboardingStep,
    ) {
        if (step === OnboardingStep.BUSINESS) return;
        const steps = readSteps(session.steps);

        if (
            getStepStatus(steps, OnboardingStep.BUSINESS) !==
            OnboardingStepStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Complete business information before continuing',
            );
        }
        if (
            step !== OnboardingStep.PREFERENCES &&
            getStepStatus(steps, OnboardingStep.PREFERENCES) !==
                OnboardingStepStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Complete store preferences before continuing',
            );
        }
    }

    private assertCompletionReady(session: OnboardingSessionWithStore) {
        if (session.store) return;
        const steps = readSteps(session.steps);

        if (
            getStepStatus(steps, OnboardingStep.BUSINESS) !==
            OnboardingStepStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Complete business information before finishing onboarding',
            );
        }
        if (
            getStepStatus(steps, OnboardingStep.PREFERENCES) !==
            OnboardingStepStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Complete store preferences before finishing onboarding',
            );
        }

        const requiredFields = [
            session.businessName,
            session.industry,
            session.businessEmail,
            session.businessPhone,
            session.country,
            session.currency,
            session.timeZone,
            session.operatingMode,
            session.offeringType,
            session.estimatedProductCount,
            session.primaryGoal,
        ];
        if (requiredFields.some((value) => value == null || value === '')) {
            throw new BadRequestException(
                'Required onboarding data is incomplete. Review Business and Preferences before finishing onboarding',
            );
        }
    }

    private async assertSlugAvailable(slug: string, currentStoreId?: string) {
        const existing = await this.prisma.store.findUnique({
            where: { slug },
            select: { id: true },
        });
        if (existing && existing.id !== currentStoreId) {
            throw new ConflictException('This store URL is already in use');
        }
    }
}

function pickDefined<T extends Record<string, unknown>>(
    value: T,
): { [K in keyof T]?: Exclude<T[K], undefined> } {
    return Object.fromEntries(
        Object.entries(value).filter(([, item]) => item !== undefined),
    ) as { [K in keyof T]?: Exclude<T[K], undefined> };
}

function persistedIdentity(
    existing: { id: string; createdAt: string } | undefined,
    now: string,
) {
    return {
        id: existing?.id ?? randomUUID(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
    };
}

function dedupeBySourceKey(rows: ProductDraftState[]): ProductDraftState[] {
    return [...new Map(rows.map((row) => [row.sourceKey, row])).values()];
}

function isMissingRequiredValue(value: unknown) {
    if (value == null) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) {
        return (
            value.length === 0 ||
            value.every(
                (item) => typeof item === 'string' && item.trim().length === 0,
            )
        );
    }
    return false;
}

/* eslint-disable */
/**
 * Auto-generated from Swagger/OpenAPI examples.
 * Do not edit manually.
 */

import type * as Models from "./api.schemas"

export const HealthResponseExample = {
    name: "Starter API",
    status: "ok",
} satisfies Models.HealthResponse

export const AuthUserResponseExample = {
    id: "example",
    name: "example",
    email: "example",
    role: "OWNER",
} satisfies Models.AuthUserResponse

export const AuthSessionResponseExample = {
    accessToken: "example",
    user: {
        id: "example",
        name: "example",
        email: "example",
        role: "OWNER",
    },
} satisfies Models.AuthSessionResponse

export const RegisterRequestExample = {
    name: "Alex Morgan",
    email: "alex@example.com",
    password: "strong-password",
} satisfies Models.RegisterRequest

export const LoginRequestExample = {
    email: "alex@example.com",
    password: "strong-password",
} satisfies Models.LoginRequest

export const StepProgressResponseExample = {
    step: "BUSINESS",
    status: "PENDING",
    completedAt: null,
    skippedAt: null,
} satisfies Models.StepProgressResponse

export const ProductDraftResponseExample = {
    id: "example",
    source: "MANUAL",
    name: "example",
    price: 0,
    category: null,
    inventory: 0,
    imageUrl: null,
} satisfies Models.ProductDraftResponse

export const PaymentDraftResponseExample = {
    key: "example",
    type: "PROVIDER",
    providerKey: null,
    accountReference: null,
    enabled: false,
} satisfies Models.PaymentDraftResponse

export const TeamInvitationResponseExample = {
    id: "example",
    email: "example",
    roleKey: "manager",
    message: null,
    status: "PENDING",
} satisfies Models.TeamInvitationResponse

export const OnboardingResponseExample = {
    id: "example",
    status: "NOT_STARTED",
    currentStep: "BUSINESS",
    steps: [
        {
            step: "BUSINESS",
            status: "PENDING",
            completedAt: null,
            skippedAt: null,
        },
    ],
    businessName: null,
    industry: null,
    businessEmail: null,
    businessPhone: null,
    country: null,
    currency: null,
    timeZone: null,
    operatingMode: "ONLINE_ONLY",
    offeringType: "PRODUCTS",
    estimatedProductCount: null,
    sellingChannels: ["example"],
    existingStoreUrl: null,
    primaryGoal: null,
    storeSlug: null,
    storeTheme: null,
    logoUrl: null,
    brandColor: null,
    storeDescription: null,
    productSetupMethod: "MANUAL",
    productImportSource: null,
    productImportUrl: null,
    productDrafts: [
        {
            id: "example",
            source: "MANUAL",
            name: "example",
            price: 0,
            category: null,
            inventory: 0,
            imageUrl: null,
        },
    ],
    paymentDrafts: [
        {
            key: "example",
            type: "PROVIDER",
            providerKey: null,
            accountReference: null,
            enabled: false,
        },
    ],
    shippingOrigin: null,
    supportedDeliveryAreas: ["example"],
    standardDeliveryCharge: null,
    freeDeliveryThreshold: null,
    localPickup: false,
    estimatedDeliveryTime: null,
    deliveryRequired: false,
    invitations: [
        {
            id: "example",
            email: "example",
            roleKey: "manager",
            message: null,
            status: "PENDING",
        },
    ],
    completedAt: null,
    storeId: null,
    dashboardPath: null,
} satisfies Models.OnboardingResponse

export const OnboardingMutationResponseExample = {
    id: "example",
    status: "NOT_STARTED",
    currentStep: "BUSINESS",
    steps: [
        {
            step: "BUSINESS",
            status: "PENDING",
            completedAt: null,
            skippedAt: null,
        },
    ],
    completedAt: null,
    storeId: null,
    dashboardPath: null,
    businessName: null,
    industry: null,
    businessEmail: null,
    businessPhone: null,
    country: null,
    currency: null,
    timeZone: null,
    operatingMode: "ONLINE_ONLY",
    offeringType: "PRODUCTS",
    estimatedProductCount: null,
    sellingChannels: ["example"],
    existingStoreUrl: null,
    primaryGoal: null,
    storeSlug: null,
    storeTheme: null,
    logoUrl: null,
    brandColor: null,
    storeDescription: null,
    productSetupMethod: "MANUAL",
    productImportSource: null,
    productImportUrl: null,
    productDrafts: [
        {
            id: "example",
            source: "MANUAL",
            name: "example",
            price: 0,
            category: null,
            inventory: 0,
            imageUrl: null,
        },
    ],
    paymentDrafts: [
        {
            key: "example",
            type: "PROVIDER",
            providerKey: null,
            accountReference: null,
            enabled: false,
        },
    ],
    shippingOrigin: null,
    supportedDeliveryAreas: ["example"],
    standardDeliveryCharge: null,
    freeDeliveryThreshold: null,
    localPickup: false,
    estimatedDeliveryTime: null,
    deliveryRequired: false,
    invitations: [
        {
            id: "example",
            email: "example",
            roleKey: "manager",
            message: null,
            status: "PENDING",
        },
    ],
} satisfies Models.OnboardingMutationResponse

export const SaveBusinessRequestExample = {
    complete: true,
    businessName: "Northstar Goods",
    industry: "Retail",
    businessEmail: "owner@example.com",
    businessPhone: "+1 555 0100",
    country: "US",
    currency: "USD",
    timeZone: "America/New_York",
} satisfies Models.SaveBusinessRequest

export const SavePreferencesRequestExample = {
    complete: true,
    operatingMode: "ONLINE_ONLY",
    offeringType: "PRODUCTS",
    estimatedProductCount: 50,
    sellingChannels: ["instagram", "marketplace"],
    existingStoreUrl: "https://shop.example.com",
    primaryGoal: "Launch my first online store",
} satisfies Models.SavePreferencesRequest

export const SaveStoreRequestExample = {
    complete: true,
    storeSlug: "northstar-goods",
    storeTheme: "minimal",
    logoUrl: "/api/v1/media/images/example.png",
    brandColor: "#111827",
    storeDescription: "Everyday goods, carefully selected.",
} satisfies Models.SaveStoreRequest

export const ManualProductInputExample = {
    name: "Canvas Tote Bag",
    price: 29.99,
    category: "Accessories",
    inventory: 25,
    imageUrl: "/api/v1/media/images/product.jpg",
} satisfies Models.ManualProductInput

export const SaveProductSetupRequestExample = {
    complete: true,
    setupMethod: "MANUAL",
    manualProduct: {
        name: "Canvas Tote Bag",
        price: 29.99,
        category: "Accessories",
        inventory: 25,
        imageUrl: "/api/v1/media/images/product.jpg",
    },
    platformName: "existing-platform",
    platformStoreUrl: "https://store.example.com",
} satisfies Models.SaveProductSetupRequest

export const CsvImportResponseExample = {
    imported: 0,
    skipped: 0,
} satisfies Models.CsvImportResponse

export const AvailablePaymentMethodResponseExample = {
    key: "card_provider",
    name: "example",
    type: "PROVIDER",
    description: "example",
} satisfies Models.AvailablePaymentMethodResponse

export const PaymentMethodInputExample = {
    key: "card_provider",
    type: "PROVIDER",
    providerKey: "card_provider",
    accountReference: "merchant-account-reference",
    enabled: true,
} satisfies Models.PaymentMethodInput

export const SavePaymentsRequestExample = {
    complete: true,
    paymentMethods: [
        {
            key: "card_provider",
            type: "PROVIDER",
            providerKey: "card_provider",
            accountReference: "merchant-account-reference",
            enabled: true,
        },
    ],
} satisfies Models.SavePaymentsRequest

export const SaveDeliveryRequestExample = {
    complete: true,
    shippingOrigin: "Brooklyn, NY",
    supportedDeliveryAreas: ["US", "CA"],
    standardDeliveryCharge: 5.99,
    freeDeliveryThreshold: 75,
    localPickup: false,
    estimatedDeliveryTime: "3–5 business days",
} satisfies Models.SaveDeliveryRequest

export const TeamInvitationInputExample = {
    email: "teammate@example.com",
    roleKey: "manager",
    message: "Welcome to the store team.",
} satisfies Models.TeamInvitationInput

export const SaveTeamRequestExample = {
    complete: true,
    invitations: [
        {
            email: "teammate@example.com",
            roleKey: "manager",
            message: "Welcome to the store team.",
        },
    ],
} satisfies Models.SaveTeamRequest

export const SkipOnboardingStepRequestExample = {
    confirmNoPhysicalDelivery: false,
} satisfies Models.SkipOnboardingStepRequest

export const CompleteOnboardingResponseExample = {
    storeId: "example",
    storeSlug: "example",
    dashboardPath: "example",
    completed: true,
} satisfies Models.CompleteOnboardingResponse

export const CompleteOnboardingRequestExample = {
    selectedPlanKey: "example",
} satisfies Models.CompleteOnboardingRequest

export const StoreSummaryResponseExample = {
    id: "example",
    name: "example",
    slug: "example",
    currency: "example",
    trialPlan: "example",
    trialEndsAt: null,
} satisfies Models.StoreSummaryResponse

export const LaunchChecklistItemResponseExample = {
    key: "ADD_PRODUCTS",
    label: "example",
    description: "example",
    status: "PENDING",
    href: "example",
} satisfies Models.LaunchChecklistItemResponse

export const DashboardResponseExample = {
    store: {
        id: "example",
        name: "example",
        slug: "example",
        currency: "example",
        trialPlan: "example",
        trialEndsAt: null,
    },
    checklist: [
        {
            key: "ADD_PRODUCTS",
            label: "example",
            description: "example",
            status: "PENDING",
            href: "example",
        },
    ],
    completedItems: 0,
    totalItems: 0,
    readyToProcessPaidOrders: false,
    readyToPublish: false,
} satisfies Models.DashboardResponse

export const UpdateChecklistRequestExample = {
    status: "PENDING",
    customDomain: "https://shop.example.com",
    note: "example",
} satisfies Models.UpdateChecklistRequest

export const MediaUploadResponseExample = {
    url: "/api/v1/media/images/550e8400-e29b-41d4-a716-446655440000.png",
} satisfies Models.MediaUploadResponse

export const StorefrontProductResponseExample = {
    id: "example",
    name: "example",
    price: 0,
    currency: "example",
    category: null,
    imageUrl: null,
} satisfies Models.StorefrontProductResponse

export const StorefrontResponseExample = {
    name: "example",
    slug: "example",
    theme: "example",
    logoUrl: null,
    brandColor: null,
    description: null,
    products: [
        {
            id: "example",
            name: "example",
            price: 0,
            currency: "example",
            category: null,
            imageUrl: null,
        },
    ],
} satisfies Models.StorefrontResponse

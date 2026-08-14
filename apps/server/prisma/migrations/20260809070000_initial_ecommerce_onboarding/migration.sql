-- CreateEnum
CREATE TYPE "AccountRole" AS ENUM ('OWNER');
CREATE TYPE "OnboardingStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'DISMISSED');
CREATE TYPE "OnboardingStep" AS ENUM ('BUSINESS', 'PREFERENCES', 'STORE', 'PRODUCTS', 'PAYMENTS', 'DELIVERY', 'TEAM', 'REVIEW');
CREATE TYPE "OnboardingStepStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED');
CREATE TYPE "OperatingMode" AS ENUM ('ONLINE_ONLY', 'PHYSICAL_ONLY', 'BOTH');
CREATE TYPE "OfferingType" AS ENUM ('PRODUCTS', 'SERVICES', 'BOTH');
CREATE TYPE "ProductSetupMethod" AS ENUM ('MANUAL', 'CSV', 'PLATFORM', 'SKIPPED');
CREATE TYPE "ProductSource" AS ENUM ('MANUAL', 'CSV', 'PLATFORM');
CREATE TYPE "PaymentMethodType" AS ENUM ('PROVIDER', 'CASH_ON_DELIVERY', 'MANUAL');
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REVOKED');
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'CANCELED');
CREATE TYPE "ChecklistKey" AS ENUM ('ADD_PRODUCTS', 'CONFIGURE_PAYMENTS', 'CONFIGURE_DELIVERY', 'CUSTOMIZE_STOREFRONT', 'CONNECT_CUSTOM_DOMAIN', 'CONFIGURE_TAXES', 'INVITE_TEAM_MEMBERS', 'PLACE_TEST_ORDER', 'PUBLISH_STORE');
CREATE TYPE "ChecklistStatus" AS ENUM ('PENDING', 'COMPLETED', 'DISMISSED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "AccountRole" NOT NULL DEFAULT 'OWNER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OnboardingSession" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "status" "OnboardingStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "currentStep" "OnboardingStep" NOT NULL DEFAULT 'BUSINESS',
    "businessName" TEXT,
    "industry" TEXT,
    "businessEmail" TEXT,
    "businessPhone" TEXT,
    "country" TEXT,
    "currency" TEXT,
    "timeZone" TEXT,
    "operatingMode" "OperatingMode",
    "offeringType" "OfferingType",
    "estimatedProductCount" INTEGER,
    "sellingChannels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "existingStoreUrl" TEXT,
    "primaryGoal" TEXT,
    "storeSlug" TEXT,
    "storeTheme" TEXT,
    "logoUrl" TEXT,
    "brandColor" TEXT,
    "storeDescription" TEXT,
    "productSetupMethod" "ProductSetupMethod",
    "productImportSource" TEXT,
    "productImportUrl" TEXT,
    "shippingOrigin" TEXT,
    "supportedDeliveryAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "standardDeliveryCharge" DECIMAL(12,2),
    "freeDeliveryThreshold" DECIMAL(12,2),
    "localPickup" BOOLEAN NOT NULL DEFAULT false,
    "estimatedDeliveryTime" TEXT,
    "deliveryRequired" BOOLEAN NOT NULL DEFAULT true,
    "selectedPlanKey" TEXT NOT NULL DEFAULT 'trial',
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OnboardingSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OnboardingStepProgress" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "step" "OnboardingStep" NOT NULL,
    "status" "OnboardingStepStatus" NOT NULL DEFAULT 'PENDING',
    "completedAt" TIMESTAMP(3),
    "skippedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OnboardingStepProgress_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OnboardingProductDraft" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "source" "ProductSource" NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "category" TEXT,
    "inventory" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "sourceKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OnboardingProductDraft_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OnboardingPaymentDraft" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" "PaymentMethodType" NOT NULL,
    "providerKey" TEXT,
    "accountReference" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OnboardingPaymentDraft_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OnboardingTeamInvitation" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "roleKey" TEXT NOT NULL,
    "message" TEXT,
    "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OnboardingTeamInvitation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "onboardingSessionId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "businessEmail" TEXT NOT NULL,
    "businessPhone" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "timeZone" TEXT NOT NULL,
    "operatingMode" "OperatingMode" NOT NULL,
    "offeringType" "OfferingType" NOT NULL,
    "estimatedProductCount" INTEGER NOT NULL,
    "sellingChannels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "existingStoreUrl" TEXT,
    "primaryGoal" TEXT NOT NULL,
    "theme" TEXT NOT NULL DEFAULT 'default',
    "logoUrl" TEXT,
    "brandColor" TEXT,
    "description" TEXT,
    "deliveryRequired" BOOLEAN NOT NULL DEFAULT true,
    "customDomain" TEXT,
    "domainDeferred" BOOLEAN NOT NULL DEFAULT false,
    "taxesReviewed" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StoreRole" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "permissions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreRole_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StoreMembership" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreMembership_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "source" "ProductSource" NOT NULL,
    "sourceKey" TEXT,
    "name" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "category" TEXT,
    "inventory" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentMethod" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" "PaymentMethodType" NOT NULL,
    "providerKey" TEXT,
    "accountReference" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DeliveryMethod" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "shippingOrigin" TEXT NOT NULL,
    "supportedDeliveryAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "standardDeliveryCharge" DECIMAL(12,2) NOT NULL,
    "freeDeliveryThreshold" DECIMAL(12,2),
    "localPickup" BOOLEAN NOT NULL DEFAULT false,
    "estimatedDeliveryTime" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DeliveryMethod_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamInvitation" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "roleKey" TEXT NOT NULL,
    "message" TEXT,
    "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TeamInvitation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "planKey" TEXT NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
    "trialEndsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TestOrder" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TestOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ChecklistProgress" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "key" "ChecklistKey" NOT NULL,
    "status" "ChecklistStatus" NOT NULL DEFAULT 'PENDING',
    "completedAt" TIMESTAMP(3),
    "dismissedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ChecklistProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "OnboardingSession_ownerId_key" ON "OnboardingSession"("ownerId");
CREATE UNIQUE INDEX "OnboardingStepProgress_sessionId_step_key" ON "OnboardingStepProgress"("sessionId", "step");
CREATE INDEX "OnboardingStepProgress_sessionId_status_idx" ON "OnboardingStepProgress"("sessionId", "status");
CREATE UNIQUE INDEX "OnboardingProductDraft_sessionId_source_sourceKey_key" ON "OnboardingProductDraft"("sessionId", "source", "sourceKey");
CREATE INDEX "OnboardingProductDraft_sessionId_idx" ON "OnboardingProductDraft"("sessionId");
CREATE UNIQUE INDEX "OnboardingPaymentDraft_sessionId_key_key" ON "OnboardingPaymentDraft"("sessionId", "key");
CREATE INDEX "OnboardingPaymentDraft_sessionId_idx" ON "OnboardingPaymentDraft"("sessionId");
CREATE UNIQUE INDEX "OnboardingTeamInvitation_sessionId_email_key" ON "OnboardingTeamInvitation"("sessionId", "email");
CREATE INDEX "OnboardingTeamInvitation_sessionId_idx" ON "OnboardingTeamInvitation"("sessionId");
CREATE UNIQUE INDEX "Store_onboardingSessionId_key" ON "Store"("onboardingSessionId");
CREATE UNIQUE INDEX "Store_slug_key" ON "Store"("slug");
CREATE INDEX "Store_ownerId_idx" ON "Store"("ownerId");
CREATE UNIQUE INDEX "StoreRole_storeId_key_key" ON "StoreRole"("storeId", "key");
CREATE UNIQUE INDEX "StoreMembership_storeId_userId_key" ON "StoreMembership"("storeId", "userId");
CREATE INDEX "StoreMembership_userId_idx" ON "StoreMembership"("userId");
CREATE UNIQUE INDEX "Product_storeId_source_sourceKey_key" ON "Product"("storeId", "source", "sourceKey");
CREATE INDEX "Product_storeId_active_idx" ON "Product"("storeId", "active");
CREATE UNIQUE INDEX "PaymentMethod_storeId_key_key" ON "PaymentMethod"("storeId", "key");
CREATE INDEX "PaymentMethod_storeId_enabled_idx" ON "PaymentMethod"("storeId", "enabled");
CREATE UNIQUE INDEX "DeliveryMethod_storeId_key" ON "DeliveryMethod"("storeId");
CREATE UNIQUE INDEX "TeamInvitation_storeId_email_key" ON "TeamInvitation"("storeId", "email");
CREATE INDEX "TeamInvitation_storeId_status_idx" ON "TeamInvitation"("storeId", "status");
CREATE UNIQUE INDEX "Subscription_storeId_key" ON "Subscription"("storeId");
CREATE UNIQUE INDEX "TestOrder_storeId_key" ON "TestOrder"("storeId");

CREATE UNIQUE INDEX "ChecklistProgress_storeId_key_key" ON "ChecklistProgress"("storeId", "key");
CREATE INDEX "ChecklistProgress_storeId_status_idx" ON "ChecklistProgress"("storeId", "status");

-- AddForeignKey
ALTER TABLE "OnboardingSession" ADD CONSTRAINT "OnboardingSession_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OnboardingStepProgress" ADD CONSTRAINT "OnboardingStepProgress_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "OnboardingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OnboardingProductDraft" ADD CONSTRAINT "OnboardingProductDraft_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "OnboardingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OnboardingPaymentDraft" ADD CONSTRAINT "OnboardingPaymentDraft_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "OnboardingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OnboardingTeamInvitation" ADD CONSTRAINT "OnboardingTeamInvitation_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "OnboardingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Store" ADD CONSTRAINT "Store_onboardingSessionId_fkey" FOREIGN KEY ("onboardingSessionId") REFERENCES "OnboardingSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Store" ADD CONSTRAINT "Store_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "StoreRole" ADD CONSTRAINT "StoreRole_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StoreMembership" ADD CONSTRAINT "StoreMembership_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StoreMembership" ADD CONSTRAINT "StoreMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StoreMembership" ADD CONSTRAINT "StoreMembership_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "StoreRole"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Product" ADD CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DeliveryMethod" ADD CONSTRAINT "DeliveryMethod_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamInvitation" ADD CONSTRAINT "TeamInvitation_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TestOrder" ADD CONSTRAINT "TestOrder_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ChecklistProgress" ADD CONSTRAINT "ChecklistProgress_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

BEGIN;

-- Move temporary onboarding child records into the owning session before dropping the tables.
ALTER TABLE "OnboardingSession"
ADD COLUMN "steps" JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN "productDrafts" JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN "paymentDrafts" JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN "invitations" JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE "OnboardingSession" AS session
SET "steps" = COALESCE((
    SELECT jsonb_agg(
        jsonb_build_object(
            'step', progress."step",
            'status', progress."status",
            'completedAt', progress."completedAt",
            'skippedAt', progress."skippedAt"
        ) ORDER BY progress."createdAt"
    )
    FROM "OnboardingStepProgress" AS progress
    WHERE progress."sessionId" = session."id"
), '[]'::jsonb),
"productDrafts" = COALESCE((
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', draft."id",
            'source', draft."source",
            'sourceKey', draft."sourceKey",
            'name', draft."name",
            'price', draft."price",
            'category', draft."category",
            'inventory', draft."inventory",
            'imageUrl', draft."imageUrl",
            'createdAt', draft."createdAt",
            'updatedAt', draft."updatedAt"
        ) ORDER BY draft."createdAt"
    )
    FROM "OnboardingProductDraft" AS draft
    WHERE draft."sessionId" = session."id"
), '[]'::jsonb),
"paymentDrafts" = COALESCE((
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', draft."id",
            'key', draft."key",
            'type', draft."type",
            'providerKey', draft."providerKey",
            'accountReference', draft."accountReference",
            'enabled', draft."enabled",
            'createdAt', draft."createdAt",
            'updatedAt', draft."updatedAt"
        ) ORDER BY draft."createdAt"
    )
    FROM "OnboardingPaymentDraft" AS draft
    WHERE draft."sessionId" = session."id"
), '[]'::jsonb),
"invitations" = COALESCE((
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', invitation."id",
            'email', invitation."email",
            'roleKey', invitation."roleKey",
            'message', invitation."message",
            'status', invitation."status",
            'createdAt', invitation."createdAt",
            'updatedAt', invitation."updatedAt"
        ) ORDER BY invitation."createdAt"
    )
    FROM "OnboardingTeamInvitation" AS invitation
    WHERE invitation."sessionId" = session."id"
), '[]'::jsonb);

DROP TABLE "OnboardingStepProgress";
DROP TABLE "OnboardingProductDraft";
DROP TABLE "OnboardingPaymentDraft";
DROP TABLE "OnboardingTeamInvitation";

COMMIT;

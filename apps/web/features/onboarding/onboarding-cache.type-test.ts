import {
    OnboardingStatusValue,
    OnboardingStepValue,
} from "@/features/onboarding/api"
import type { OnboardingPatch } from "./onboarding-cache"

const patch = {
    id: "onboarding_1",
    status: OnboardingStatusValue.IN_PROGRESS,
    currentStep: OnboardingStepValue.PREFERENCES,
    steps: [],
    businessName: "Northstar Goods",
} satisfies OnboardingPatch

void patch

// @ts-expect-error progress metadata is required on mutation patches
const missingProgress: OnboardingPatch = { businessName: "Northstar Goods" }
void missingProgress

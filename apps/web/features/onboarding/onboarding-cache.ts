import type { OnboardingData } from "@/features/onboarding/api"

export type OnboardingPatch = Partial<OnboardingData> &
    Pick<OnboardingData, "id" | "status" | "currentStep" | "steps">

export function mergeOnboardingPatch(
    current: OnboardingData | undefined,
    patch: OnboardingPatch
): OnboardingData | undefined {
    return current ? { ...current, ...patch } : current
}

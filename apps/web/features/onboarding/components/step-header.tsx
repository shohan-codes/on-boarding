import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepHeader({ currentStep }: { currentStep: OnboardingStep }) {
    return (
        <header>
            <p className="text-xs font-semibold text-primary">{currentStep.content.eyebrow}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {currentStep.content.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {currentStep.content.description}
            </p>
        </header>
    )
}

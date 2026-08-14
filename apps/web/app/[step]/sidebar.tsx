import type { RemixiconComponentType } from "@remixicon/react"
import {
    RiBankCardLine,
    RiBuilding2Line,
    RiCheckLine,
    RiFileList3Line,
    RiInformationLine,
    RiPaletteLine,
    RiSettings3Line,
    RiShoppingBag3Line,
    RiTeamLine,
    RiTruckLine,
} from "@remixicon/react"

import { cn } from "@workspace/react/lib/utils"

import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { STEPS } from "@/features/onboarding/config/steps"

const iconByName = {
    business: RiBuilding2Line,
    preferences: RiSettings3Line,
    store: RiPaletteLine,
    products: RiShoppingBag3Line,
    payments: RiBankCardLine,
    delivery: RiTruckLine,
    team: RiTeamLine,
    review: RiFileList3Line,
} satisfies Record<OnboardingStep["sidebar"]["icon"], RemixiconComponentType>

export function Sidebar({ currentStep }: { currentStep: OnboardingStep }) {
    return (
        <aside className="relative hidden h-full overflow-y-auto rounded-2xl bg-muted/70 lg:block">
            <div className="px-7 py-7">
                <div className="flex items-start gap-2.5 text-xs font-medium text-foreground">
                    <RiInformationLine className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span>Progress is saved after each successful step and can be resumed later.</span>
                </div>

                <div className="mt-7 space-y-3">
                    {STEPS.map((step) => (
                        <StepIndicator key={step.name} step={step} currentStep={currentStep} />
                    ))}
                </div>
            </div>
        </aside>
    )
}

function StepIndicator({
    step,
    currentStep,
}: {
    step: OnboardingStep
    currentStep: OnboardingStep
}) {
    const isCompleted = step.order < currentStep.order
    const isCurrent = step.order === currentStep.order
    const Icon = iconByName[step.sidebar.icon]
    const hasNext = step.order < STEPS.length

    return (
        <div className="flex gap-3.5">
            <div className="relative flex w-9 shrink-0 justify-center">
                <div
                    className={cn(
                        "relative z-10 grid size-9 place-items-center rounded-full bg-background text-muted-foreground ring-1 ring-border",
                        isCompleted && "bg-primary text-primary-foreground ring-primary",
                        isCurrent && "text-primary ring-2 ring-primary/25"
                    )}
                >
                    {isCompleted ? <RiCheckLine className="size-4" /> : <Icon className="size-4" />}
                </div>
                {hasNext ? (
                    <span
                        aria-hidden="true"
                        className={cn(
                            "absolute top-9 -bottom-3 left-1/2 w-px -translate-x-1/2 bg-border",
                            isCompleted && "bg-primary"
                        )}
                    />
                ) : null}
            </div>

            <div className="min-w-0 pt-0.5">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-foreground">{step.sidebar.title}</h2>
                    {step.optional ? (
                        <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                            Optional
                        </span>
                    ) : null}
                </div>
                <p className="mt-1 max-w-72 text-xs leading-relaxed text-muted-foreground">
                    {step.sidebar.description}
                </p>
            </div>
        </div>
    )
}

"use client"

import { RiArrowLeftLine, RiArrowRightLine, RiLoader4Line } from "@remixicon/react"
import Link from "next/link"

import { Button } from "@workspace/react/components/shadcn/button"

import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { getIsLastStep, getPreviousStep } from "@/features/onboarding/config/steps"

type StepNavigationProps = {
    currentStep: OnboardingStep
    form?: string
    pending?: boolean
    onSkip?: () => void
    skipPending?: boolean
    submitLabel?: string
}

export function StepNavigation({
    currentStep,
    form,
    pending = false,
    onSkip,
    skipPending = false,
    submitLabel,
}: StepNavigationProps) {
    const previousStep = getPreviousStep(currentStep)
    const isLastStep = getIsLastStep(currentStep)

    return (
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
            {previousStep ? (
                <Button asChild variant="ghost" className="px-2">
                    <Link href={`/${previousStep.name}`}>
                        <RiArrowLeftLine />
                        Back
                    </Link>
                </Button>
            ) : null}

            <div className="ms-auto flex items-center gap-2">
                {currentStep.optional && onSkip ? (
                    <Button type="button" variant="ghost" onClick={onSkip} disabled={pending || skipPending}>
                        {skipPending ? <RiLoader4Line className="animate-spin" /> : null}
                        Skip for now
                    </Button>
                ) : null}
                <Button type="submit" form={form} size="lg" disabled={pending || skipPending}>
                    {pending ? <RiLoader4Line className="animate-spin" /> : null}
                    {submitLabel ?? (isLastStep ? "Create store" : "Save and continue")}
                    {!pending ? <RiArrowRightLine /> : null}
                </Button>
            </div>
        </div>
    )
}

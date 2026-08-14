"use client"

import type { ReactNode } from "react"

import { LoadingState, RetryErrorState } from "@workspace/react/components/custom/async-state"
import { ErrorMessage } from "@workspace/react/components/custom/error-message"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { StepHeader } from "@/features/onboarding/components/step-header"
import { StepNavigation } from "@/features/onboarding/components/step-navigation"

export type OnboardingStepFrameProps = {
    currentStep: OnboardingStep
    loading: boolean
    loadError?: string | null
    onRetry: () => void
    form: string
    pending?: boolean
    onSkip?: () => void
    skipPending?: boolean
    submitLabel?: string
    hideNavigation?: boolean
    errors?: Array<string | null | undefined>
    children: ReactNode
}

export function OnboardingStepFrame({
    currentStep,
    loading,
    loadError,
    onRetry,
    form,
    pending = false,
    onSkip,
    skipPending = false,
    submitLabel,
    hideNavigation = false,
    errors = [],
    children,
}: OnboardingStepFrameProps) {
    if (loading) return <LoadingState label="Loading saved progress…" />

    if (loadError) {
        return (
            <RetryErrorState
                title="We couldn't load your setup"
                message={loadError}
                onRetry={onRetry}
            />
        )
    }

    const visibleErrors = [...new Set(errors.filter(Boolean))] as string[]

    return (
        <>
            <StepHeader currentStep={currentStep} />
            {children}
            {visibleErrors.map((error) => (
                <ErrorMessage key={error} className="mt-4">
                    {error}
                </ErrorMessage>
            ))}
            {!hideNavigation ? (
                <StepNavigation
                    currentStep={currentStep}
                    form={form}
                    pending={pending}
                    onSkip={onSkip}
                    skipPending={skipPending}
                    submitLabel={submitLabel}
                />
            ) : null}
        </>
    )
}

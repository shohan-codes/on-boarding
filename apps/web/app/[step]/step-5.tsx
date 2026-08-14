"use client"

import { RiBankCardLine } from "@remixicon/react"
import { Switch } from "@workspace/react/components/shadcn/switch"

import { InputField } from "@workspace/react/components/custom/form-field"
import { PaymentMethodTypeValue } from "@/features/onboarding/api"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { usePaymentsStep } from "@/features/onboarding/hooks/use-payments-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepFive({ currentStep }: { currentStep: OnboardingStep }) {
    return <PaymentsStep currentStep={currentStep} />
}

function PaymentsStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = usePaymentsStep(currentStep)

    return (
        <OnboardingStepFrame
            currentStep={currentStep}
            loading={state.loading}
            loadError={state.loadError}
            onRetry={state.retry}
            form={currentStep.name}
            pending={state.pending}
            onSkip={state.skip}
            skipPending={state.skipPending}
            errors={state.formErrors}
        >
            <OnboardingForm
                id={currentStep.name}
                onSubmit={state.submit}
                className="space-y-3"
            >
                {state.methods.map((method) => (
                    <PaymentMethodCard
                        key={method.key}
                        method={method}
                        state={state}
                    />
                ))}
                <p className="pt-2 text-sm text-muted-foreground">
                    {state.enabledCount > 0
                        ? `${state.enabledCount} payment method${state.enabledCount === 1 ? "" : "s"} will be enabled.`
                        : "No payment method is enabled yet. Your dashboard will show that paid orders are not ready."}
                </p>
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

type PaymentsState = ReturnType<typeof usePaymentsStep>

function PaymentMethodCard({
    method,
    state,
}: {
    method: PaymentsState["methods"][number]
    state: PaymentsState
}) {
    const payment = state.paymentState[method.key] ?? {
        enabled: false,
        accountReference: "",
    }
    const accountError = state.paymentError(method.key)?.accountReference

    return (
        <section className="rounded-2xl border border-border p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                    <RiBankCardLine className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="font-semibold">{method.name}</h2>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {method.description}
                            </p>
                        </div>
                        <Switch
                            checked={payment.enabled}
                            onCheckedChange={ (checked) =>
                                state.setEnabled(method.key, checked)
                            }
                        />
                    </div>
                    {method.type === PaymentMethodTypeValue.PROVIDER && payment.enabled ? (
                        <InputField
                            id={`${method.key}-account`}
                            label="Connected account reference"
                            value={payment.accountReference}
                            onChange={ (event) =>
                                state.setAccountReference(
                                    method.key,
                                    event.target.value
                                )
                            }
                            error={accountError}
                            placeholder="Merchant/account reference"
                            description="Provider OAuth/credential exchange should supply this value in production."
                            className="mt-4"
                            required
                        />
                    ) : null}
                </div>
            </div>
        </section>
    )
}

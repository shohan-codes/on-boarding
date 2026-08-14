"use client"

import { Switch } from "@workspace/react/components/shadcn/switch"

import { InputField } from "@workspace/react/components/custom/form-field"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { useDeliveryStep } from "@/features/onboarding/hooks/use-delivery-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepSix({ currentStep }: { currentStep: OnboardingStep }) {
    return <DeliveryStep currentStep={currentStep} />
}

function DeliveryStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useDeliveryStep(currentStep)
    const { values, setValue, fieldErrors } = state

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
                className="grid gap-5 sm:grid-cols-2"
            >
                <InputField
                    label="Shipping origin"
                    id="shipping-origin"
                    value={values.shippingOrigin}
                    onChange={ (event) =>
                        setValue("shippingOrigin", event.target.value)
                    }
                    error={fieldErrors.shippingOrigin}
                    placeholder="Warehouse or dispatch city"
                    required
                    className="sm:col-span-2"
                />
                <InputField
                    label="Supported delivery areas"
                    id="delivery-areas"
                    value={values.supportedDeliveryAreas}
                    onChange={ (event) => setValue("supportedDeliveryAreas", event.target.value)}
                    error={fieldErrors.supportedDeliveryAreas}
                    placeholder="United States, Canada"
                    className="sm:col-span-2"
                    required
                    description="Separate countries, regions or zones with commas."
                />
                <InputField
                    label="Standard delivery charge"
                    id="delivery-charge"
                    type="number"
                    min={0}
                    step="0.01"
                    value={values.standardDeliveryCharge}
                    onChange={ (event) =>
                        setValue("standardDeliveryCharge", event.target.value)
                    }
                    error={fieldErrors.standardDeliveryCharge}
                    required
                />
                <InputField
                    label="Free delivery threshold"
                    id="free-threshold"
                    type="number"
                    min={0}
                    step="0.01"
                    value={values.freeDeliveryThreshold}
                    onChange={ (event) =>
                        setValue("freeDeliveryThreshold", event.target.value)
                    }
                    error={fieldErrors.freeDeliveryThreshold}
                    placeholder="Optional"
                />
                <InputField
                    label="Estimated delivery time"
                    id="delivery-time"
                    value={values.estimatedDeliveryTime}
                    onChange={ (event) =>
                        setValue("estimatedDeliveryTime", event.target.value)
                    }
                    error={fieldErrors.estimatedDeliveryTime}
                    placeholder="3–5 business days"
                    required
                />
                <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                    <div>
                        <p className="text-sm font-medium">Local pickup</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Let customers collect eligible orders.
                        </p>
                    </div>
                    <Switch
                        checked={values.localPickup}
                        onCheckedChange={ (checked) =>
                            setValue("localPickup", checked)
                        }
                    />
                </div>
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

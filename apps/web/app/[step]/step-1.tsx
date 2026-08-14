"use client"

import { InputField } from "@workspace/react/components/custom/form-field"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { useBusinessStep } from "@/features/onboarding/hooks/use-business-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepOne({ currentStep }: { currentStep: OnboardingStep }) {
    return <BusinessStep currentStep={currentStep} />
}

function BusinessStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useBusinessStep(currentStep)
    const { values, setValue, fieldErrors } = state

    return (
        <OnboardingStepFrame
            currentStep={currentStep}
            loading={state.loading}
            loadError={state.loadError}
            onRetry={state.retry}
            form={currentStep.name}
            pending={state.pending}
            errors={[state.formError]}
        >
            <OnboardingForm
                id={currentStep.name}
                onSubmit={state.submit}
                className="grid gap-5 sm:grid-cols-2"
            >
                <InputField
                    id="business-name"
                    label="Business or store name"
                    placeholder="Northstar Goods"
                    value={values.businessName}
                    onChange={ (event) =>
                        setValue("businessName", event.target.value)
                    }
                    error={fieldErrors.businessName}
                    required
                    className="sm:col-span-2"
                />
                <InputField
                    id="industry"
                    label="Business type or industry"
                    placeholder="Retail, fashion, food, services…"
                    value={values.industry}
                    onChange={ (event) => setValue("industry", event.target.value)}
                    error={fieldErrors.industry}
                    required
                    className="sm:col-span-2"
                />
                <InputField
                    id="business-email"
                    type="email"
                    label="Business email"
                    placeholder="owner@example.com"
                    value={values.businessEmail}
                    onChange={ (event) =>
                        setValue("businessEmail", event.target.value)
                    }
                    error={fieldErrors.businessEmail}
                    required
                />
                <InputField
                    id="business-phone"
                    label="Phone number"
                    placeholder="+1 555 0100"
                    value={values.businessPhone}
                    onChange={ (event) =>
                        setValue("businessPhone", event.target.value)
                    }
                    error={fieldErrors.businessPhone}
                    required
                />
                <InputField
                    id="country"
                    label="Country code"
                    placeholder="US"
                    description="Use the ISO 3166-1 alpha-2 code, for example US or BD."
                    value={values.country}
                    onChange={ (event) =>
                        setValue("country", event.target.value.toUpperCase())
                    }
                    error={fieldErrors.country}
                    maxLength={2}
                    inputClassName="uppercase"
                    required
                />
                <InputField
                    id="currency"
                    label="Default currency"
                    placeholder="USD"
                    description="Use a three-letter currency code, for example USD or BDT."
                    value={values.currency}
                    onChange={ (event) =>
                        setValue("currency", event.target.value.toUpperCase())
                    }
                    error={fieldErrors.currency}
                    maxLength={3}
                    inputClassName="uppercase"
                    required
                />
                <InputField
                    id="time-zone"
                    label="Time zone"
                    placeholder="Asia/Dhaka"
                    description="Use an IANA time-zone identifier; the browser value is prefilled when available."
                    value={values.timeZone}
                    onChange={ (event) => setValue("timeZone", event.target.value)}
                    error={fieldErrors.timeZone}
                    required
                    className="sm:col-span-2"
                />
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

"use client"

import { Button } from "@workspace/react/components/shadcn/button"

import { ChoiceCard } from "@workspace/react/components/custom/choice-card"
import { FormField, InputField, TextareaField } from "@workspace/react/components/custom/form-field"
import {
    OfferingTypeValue,
    OperatingModeValue,
    type OfferingType,
    type OperatingMode,
} from "@/features/onboarding/api"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { usePreferencesStep } from "@/features/onboarding/hooks/use-preferences-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

const operatingModes: Array<[OperatingMode, string, string]> = [
    [
        OperatingModeValue.ONLINE_ONLY,
        "Online only",
        "Sell through your storefront and online channels.",
    ],
    [
        OperatingModeValue.PHYSICAL_ONLY,
        "Physical store",
        "Use the platform around an in-person business.",
    ],
    [OperatingModeValue.BOTH, "Online + physical", "Operate both online and in-person sales."],
]

const offeringTypes: Array<[OfferingType, string]> = [
    [OfferingTypeValue.PRODUCTS, "Products"],
    [OfferingTypeValue.SERVICES, "Services"],
    [OfferingTypeValue.BOTH, "Products + services"],
]

export function StepTwo({ currentStep }: { currentStep: OnboardingStep }) {
    return <PreferencesStep currentStep={currentStep} />
}

function PreferencesStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = usePreferencesStep(currentStep)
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
                className="space-y-7"
            >
                <FormField
                    label="Where do you sell?"
                    error={fieldErrors.operatingMode}
                    required
                >
                    <div className="grid gap-2 sm:grid-cols-3">
                        {operatingModes.map(([value, label, description]) => (
                            <ChoiceCard
                                key={value}
                                selected={values.operatingMode === value}
                                onSelect={ () => setValue("operatingMode", value)}
                                title={label}
                                description={description}
                            />
                        ))}
                    </div>
                </FormField>

                <FormField
                    label="What do you sell?"
                    error={fieldErrors.offeringType}
                    required
                >
                    <div className="flex flex-wrap gap-2">
                        {offeringTypes.map(([value, label]) => (
                            <Button
                                key={value}
                                type="button"
                                variant={
                                    values.offeringType === value
                                        ? "default"
                                        : "outline"
                                }
                                onClick={ () => setValue("offeringType", value)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </FormField>

                <div className="grid gap-5 sm:grid-cols-2">
                    <InputField
                        label="Estimated number of products"
                        id="estimated-products"
                        type="number"
                        min={0}
                        max={1000000}
                        value={values.estimatedProductCount}
                        onChange={ (event) =>
                            setValue("estimatedProductCount", event.target.value)
                        }
                        error={fieldErrors.estimatedProductCount}
                        required
                    />
                    <InputField
                        label="Current selling channels"
                        id="selling-channels"
                        value={values.sellingChannels}
                        onChange={ (event) =>
                            setValue("sellingChannels", event.target.value)
                        }
                        error={fieldErrors.sellingChannels}
                        placeholder="Instagram, marketplace, retail shop"
                        description="Separate channels with commas."
                    />
                    <InputField
                        label="Existing website or store URL"
                        id="existing-url"
                        type="url"
                        value={values.existingStoreUrl}
                        onChange={ (event) =>
                            setValue("existingStoreUrl", event.target.value)
                        }
                        error={fieldErrors.existingStoreUrl}
                        placeholder="https://shop.example.com"
                        className="sm:col-span-2"
                    />
                    <TextareaField
                        label="Primary business goal"
                        id="primary-goal"
                        value={values.primaryGoal}
                        onChange={ (event) =>
                            setValue("primaryGoal", event.target.value)
                        }
                        error={fieldErrors.primaryGoal}
                        placeholder="Launch my first store and start taking online orders."
                        required
                        className="sm:col-span-2"
                    />
                </div>
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

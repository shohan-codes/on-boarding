"use client"

import { Input } from "@workspace/react/components/shadcn/input"

import { ChoiceCard } from "@workspace/react/components/custom/choice-card"
import { FormField, InputField, TextareaField } from "@workspace/react/components/custom/form-field"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import {
    storefrontThemes,
    useStoreStep,
} from "@/features/onboarding/hooks/use-store-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

const storefrontBaseUrl =
    process.env.NEXT_PUBLIC_STOREFRONT_BASE_URL ?? "your-store-domain"

export function StepThree({ currentStep }: { currentStep: OnboardingStep }) {
    return <StoreIdentityStep currentStep={currentStep} />
}

function StoreIdentityStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useStoreStep(currentStep)
    const { values, setValue, fieldErrors, uploadFieldErrors } = state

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
                className="space-y-7"
            >
                <FormField
                    label="Store URL"
                    htmlFor="store-slug"
                    description="You can connect a custom domain later."
                    error={fieldErrors.storeSlug}
                >
                    <div className="flex items-center rounded-xl bg-input/50 ps-3 focus-within:ring-2 focus-within:ring-ring/30">
                        <span className="shrink-0 text-sm text-muted-foreground">
                            {storefrontBaseUrl}/
                        </span>
                        <Input
                            id="store-slug"
                            value={values.storeSlug}
                            onChange={ (event) => state.setSlug(event.target.value)}
                            className="h-10 rounded-xl bg-transparent shadow-none focus-visible:ring-0"
                            aria-invalid={Boolean(
                                fieldErrors.storeSlug
                            )}
                            required
                        />
                    </div>
                </FormField>

                <FormField
                    label="Theme"
                    error={fieldErrors.storeTheme}
                >
                    <div className="grid gap-2 sm:grid-cols-3">
                        {storefrontThemes.map((theme) => (
                            <ChoiceCard
                                key={theme}
                                selected={values.storeTheme === theme}
                                onSelect={ () => setValue("storeTheme", theme)}
                                title={theme}
                                className="h-20 capitalize"
                            />
                        ))}
                    </div>
                </FormField>

                <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
                    <InputField
                        label="Store logo"
                        id="logo-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={ (event) =>
                            state.setLogoFile(event.target.files?.[0] ?? null)
                        }
                        error={fieldErrors.logoUrl ?? uploadFieldErrors.file}
                        inputClassName="h-11 py-2"
                        description={
                            values.logoUrl
                                ? "A saved logo is already attached. Choose another image to replace it."
                                : "JPEG, PNG, or WebP up to 5 MB."
                        }
                    />
                    <FormField
                        label="Brand color"
                        htmlFor="brand-color"
                        error={fieldErrors.brandColor}
                    >
                        <div className="flex h-10 items-center gap-2 rounded-xl bg-input/50 px-2.5">
                            <input
                                id="brand-color"
                                type="color"
                                value={values.brandColor}
                                onChange={ (event) =>
                                    setValue("brandColor", event.target.value)
                                }
                                className="size-6 rounded border-0 bg-transparent p-0"
                            />
                            <span className="font-mono text-xs">
                                {values.brandColor}
                            </span>
                        </div>
                    </FormField>
                </div>

                <TextareaField
                    label="Short store description"
                    id="store-description"
                    value={values.storeDescription}
                    onChange={ (event) =>
                        setValue("storeDescription", event.target.value)
                    }
                    error={fieldErrors.storeDescription}
                    maxLength={500}
                    placeholder="What should customers know about your store?"
                />
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

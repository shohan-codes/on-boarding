"use client"

import { RiFileUploadLine, RiLinksLine, RiPencilLine } from "@remixicon/react"
import { Input } from "@workspace/react/components/shadcn/input"

import { ChoiceCard } from "@workspace/react/components/custom/choice-card"
import { FormField, InputField } from "@workspace/react/components/custom/form-field"
import {
    ProductSetupMethodValue,
    type ProductSetupMethod,
} from "@/features/onboarding/api"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { useProductsStep } from "@/features/onboarding/hooks/use-products-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

const methods: Array<
    [Exclude<ProductSetupMethod, typeof ProductSetupMethodValue.SKIPPED>, string, string, typeof RiPencilLine]
> = [
    [
        ProductSetupMethodValue.MANUAL,
        "Add manually",
        "Create the first product with the essential catalog fields.",
        RiPencilLine,
    ],
    [
        ProductSetupMethodValue.CSV,
        "Import CSV",
        "Upload a CSV containing at least name and price columns.",
        RiFileUploadLine,
    ],
    [
        ProductSetupMethodValue.PLATFORM,
        "Existing platform",
        "Record the platform you want to import from next.",
        RiLinksLine,
    ],
]

export function StepFour({ currentStep }: { currentStep: OnboardingStep }) {
    return <ProductsStep currentStep={currentStep} />
}

function ProductsStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useProductsStep(currentStep)
    const { values } = state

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
                <div className="grid gap-2 sm:grid-cols-3">
                    {methods.map(([value, label, description, Icon]) => (
                        <ChoiceCard
                            key={value}
                            selected={values.method === value}
                            onSelect={() => state.setMethod(value)}
                            title={label}
                            description={description}
                            icon={Icon}
                        />
                    ))}
                </div>

                {values.method === ProductSetupMethodValue.MANUAL ? (
                    <ManualProductFields state={state} />
                ) : null}
                {values.method === ProductSetupMethodValue.CSV ? <CsvFields state={state} /> : null}
                {values.method === ProductSetupMethodValue.PLATFORM ? (
                    <PlatformFields state={state} />
                ) : null}
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

type ProductsState = ReturnType<typeof useProductsStep>

function ManualProductFields({ state }: { state: ProductsState }) {
    const { values, manualProductErrors, uploadFieldErrors } = state
    return (
        <div className="grid gap-5 rounded-2xl border border-border p-5 sm:grid-cols-2">
            <InputField
                label="Product name"
                id="product-name"
                value={values.name}
                onChange={(event) => state.setManualProductValue("name", event.target.value)}
                error={manualProductErrors.name}
                required
                className="sm:col-span-2"
            />
            <InputField
                label="Price"
                id="product-price"
                type="number"
                min={0}
                step="0.01"
                value={values.price}
                onChange={(event) => state.setManualProductValue("price", event.target.value)}
                error={manualProductErrors.price}
                required
            />
            <InputField
                label="Inventory"
                id="product-inventory"
                type="number"
                min={0}
                step="1"
                value={values.inventory}
                onChange={(event) => state.setManualProductValue("inventory", event.target.value)}
                error={manualProductErrors.inventory}
                required
            />
            <InputField
                label="Category"
                id="product-category"
                value={values.category}
                onChange={(event) => state.setManualProductValue("category", event.target.value)}
                error={manualProductErrors.category}
            />
            <InputField
                label="Product image"
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={ (event) =>
                    state.setImageFile(event.target.files?.[0] ?? null)
                }
                error={manualProductErrors.imageUrl ?? uploadFieldErrors.file}
                inputClassName="h-11 py-2"
                description={
                    values.imageUrl
                        ? "A saved image is attached. Choose another image to replace it."
                        : "JPEG, PNG, or WebP up to 5 MB."
                }
            />
        </div>
    )
}

function CsvFields({ state }: { state: ProductsState }) {
    const csvError = state.csvFieldErrors.file
    return (
        <FormField
            label="Product CSV"
            htmlFor="product-csv"
            description="Required columns: name, price. Optional: category, inventory, imageUrl."
            error={csvError}
        >
            <Input
                id="product-csv"
                type="file"
                accept=".csv,text/csv"
                onChange={ (event) =>
                    state.setCsvFile(event.target.files?.[0] ?? null)
                }
                aria-invalid={Boolean(csvError)}
                className="h-11 rounded-xl py-2"
            />
            {state.hasSavedCsv && !state.values.file ? (
                <p className="mt-2 text-xs text-muted-foreground">
                    A CSV import is already saved. Continue to keep it.
                </p>
            ) : null}
        </FormField>
    )
}

function PlatformFields({ state }: { state: ProductsState }) {
    const { values, saveFieldErrors } = state
    return (
        <div className="grid gap-5 sm:grid-cols-2">
            <InputField
                label="Existing platform"
                id="platform-name"
                value={values.platformName}
                onChange={(event) => state.setPlatformName(event.target.value)}
                error={saveFieldErrors.platformName}
                placeholder="Your current ecommerce platform"
                required
            />
            <InputField
                label="Store URL"
                id="platform-url"
                type="url"
                value={values.platformStoreUrl}
                onChange={ (event) =>
                    state.setPlatformStoreUrl(event.target.value)
                }
                error={saveFieldErrors.platformStoreUrl}
                placeholder="https://…"
                required
            />
            <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
                This onboarding flow records the source store. Provider-specific
                credential exchange belongs to the later import integration, not
                the onboarding contract.
            </p>
        </div>
    )
}

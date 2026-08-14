"use client"

import type { FormEvent } from "react"

import {
    childErrorMessage,
    childErrors,
} from "@workspace/react/lib/form-errors"
import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type {
    MediaUploadImageBody,
    OnboardingImportProductsCsvBody,
    SaveProductSetupRequest,
} from "@/features/onboarding/api"
import {
    ProductSetupMethodValue,
    ProductSourceValue,
    onboardingApi,
    type OnboardingData,
    type ProductSetupMethod,
} from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { useHydratedFormState } from "@workspace/react/hooks/use-hydrated-form-state"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

type ProductValues = {
    method: Exclude<ProductSetupMethod, typeof ProductSetupMethodValue.SKIPPED>
    name: string
    price: string
    category: string
    inventory: string
    imageUrl: string
    imageFile: File | null
    file: File | null
    platformName: string
    platformStoreUrl: string
}

type ManualProduct = NonNullable<SaveProductSetupRequest["manualProduct"]>
type ManualProductField = keyof ManualProduct & keyof ProductValues

const initialValues: ProductValues = {
    method: ProductSetupMethodValue.MANUAL,
    name: "",
    price: "",
    category: "",
    inventory: "0",
    imageUrl: "",
    imageFile: null,
    file: null,
    platformName: "",
    platformStoreUrl: "",
}

function fromOnboarding(data: OnboardingData): ProductValues {
    const first = data.productDrafts[0]
    const savedMethod = data.productSetupMethod
    return {
        method:
            savedMethod && savedMethod !== ProductSetupMethodValue.SKIPPED
                ? savedMethod
                : ProductSetupMethodValue.MANUAL,
        name: first?.name ?? "",
        price: first ? String(first.price) : "",
        category: first?.category ?? "",
        inventory: first ? String(first.inventory) : "0",
        imageUrl: first?.imageUrl ?? "",
        imageFile: null,
        file: null,
        platformName: data.productImportSource ?? "",
        platformStoreUrl: data.productImportUrl ?? "",
    }
}

export function useProductsStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const form = useHydratedFormState(query.data, initialValues, fromOnboarding)
    const upload = onboardingApi.useUploadImage()
    const save = onboardingApi.useSaveProducts({
        mutation: { onSuccess: navigation.continueWith },
    })
    const csvImport = onboardingApi.useImportProductsCsv({
        mutation: {
            onSuccess: async () =>
                navigation.continueWith(await onboardingApi.get()),
        },
    })
    const saveError = useApiErrorState<SaveProductSetupRequest>(save.error)
    const uploadError = useApiErrorState<MediaUploadImageBody>(upload.error)
    const csvError = useApiErrorState<OnboardingImportProductsCsvBody>(
        csvImport.error
    )
    const manualProductNode = saveError.fieldErrors.manualProduct
    const manualProductErrors = childErrors<ManualProduct>(manualProductNode)

    function setMethod(value: ProductValues["method"]) {
        saveError.clearField("setupMethod")
        saveError.clearField("manualProduct")
        saveError.clearField("platformName")
        saveError.clearField("platformStoreUrl")
        form.setValue("method", value)
    }

    function setManualProductValue<K extends ManualProductField>(
        key: K,
        value: ProductValues[K]
    ) {
        saveError.clearObjectField("manualProduct", key)
        form.setValue(key, value)
    }

    function setImageFile(file: File | null) {
        saveError.clearObjectField("manualProduct", "imageUrl")
        uploadError.clearField("file")
        form.setValue("imageFile", file)
    }

    function setCsvFile(file: File | null) {
        csvError.clearField("file")
        form.setValue("file", file)
    }

    function setPlatformName(value: string) {
        saveError.clearField("platformName")
        form.setValue("platformName", value)
    }

    function setPlatformStoreUrl(value: string) {
        saveError.clearField("platformStoreUrl")
        form.setValue("platformStoreUrl", value)
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const values = form.values

        if (values.method === ProductSetupMethodValue.CSV) {
            if (values.file) {
                csvImport.mutate({ data: { file: values.file } })
            } else {
                save.mutate({
                    data: {
                        setupMethod: ProductSetupMethodValue.CSV,
                        complete: true,
                    },
                })
            }
            return
        }

        if (values.method === ProductSetupMethodValue.MANUAL) {
            try {
                const uploaded = values.imageFile
                    ? await upload.mutateAsync({
                          data: { file: values.imageFile },
                      })
                    : null
                const nextImageUrl = uploaded?.url ?? values.imageUrl
                save.mutate({
                    data: {
                        setupMethod: ProductSetupMethodValue.MANUAL,
                        complete: true,
                        manualProduct: {
                            name: values.name,
                            price: Number(values.price),
                            ...(values.category.trim()
                                ? { category: values.category.trim() }
                                : {}),
                            inventory: Number(values.inventory),
                            ...(nextImageUrl.trim()
                                ? { imageUrl: nextImageUrl.trim() }
                                : {}),
                        },
                    },
                })
            } catch {
                // Upload mutation exposes the error state.
            }
            return
        }

        save.mutate({
            data: {
                setupMethod: ProductSetupMethodValue.PLATFORM,
                complete: true,
                platformName: values.platformName,
                platformStoreUrl: values.platformStoreUrl,
            },
        })
    }

    return {
        ...form,
        setMethod,
        setManualProductValue,
        setImageFile,
        setCsvFile,
        setPlatformName,
        setPlatformStoreUrl,
        manualProductErrors,
        hasSavedCsv: Boolean(
            query.data?.productDrafts.some(
                (draft) => draft.source === ProductSourceValue.CSV
            )
        ),
        submit,
        skip: () => navigation.skip(),
        skipPending: navigation.skipPending,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: save.isPending || csvImport.isPending || upload.isPending,
        saveFieldErrors: saveError.fieldErrors,
        csvFieldErrors: csvError.fieldErrors,
        uploadFieldErrors: uploadError.fieldErrors,
        formErrors: [
            saveError.formError,
            childErrorMessage(manualProductNode),
            csvError.formError,
            uploadError.formError,
            navigation.skipError?.message ?? null,
        ],
    }
}

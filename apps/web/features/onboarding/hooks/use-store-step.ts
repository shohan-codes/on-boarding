"use client"

import type { FormEvent } from "react"

import { slugify } from "@workspace/react/lib/string"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type {
    MediaUploadImageBody,
    SaveStoreRequest,
} from "@/features/onboarding/api"
import { onboardingApi, type OnboardingData } from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { useHydratedFormState } from "@workspace/react/hooks/use-hydrated-form-state"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

export const storefrontThemes = ["minimal", "editorial", "bold"] as const
export type StorefrontTheme = (typeof storefrontThemes)[number]

type StoreValues = {
    storeSlug: string
    storeTheme: StorefrontTheme
    logoUrl: string
    logoFile: File | null
    brandColor: string
    storeDescription: string
}

type StoreField = Exclude<keyof StoreValues, "logoFile"> & keyof SaveStoreRequest

const initialValues: StoreValues = {
    storeSlug: "",
    storeTheme: "minimal",
    logoUrl: "",
    logoFile: null,
    brandColor: "#111827",
    storeDescription: "",
}

function fromOnboarding(data: OnboardingData): StoreValues {
    return {
        storeSlug: data.storeSlug ?? slugify(data.businessName ?? "my-store", 63),
        storeTheme: (data.storeTheme as StorefrontTheme | null) ?? "minimal",
        logoUrl: data.logoUrl ?? "",
        logoFile: null,
        brandColor: data.brandColor ?? "#111827",
        storeDescription: data.storeDescription ?? "",
    }
}

export function useStoreStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const form = useHydratedFormState(query.data, initialValues, fromOnboarding)
    const upload = onboardingApi.useUploadImage()
    const save = onboardingApi.useSaveStore({
        mutation: { onSuccess: navigation.continueWith },
    })
    const saveError = useApiErrorState<SaveStoreRequest>(save.error)
    const uploadError = useApiErrorState<MediaUploadImageBody>(upload.error)

    function setValue<K extends StoreField>(key: K, value: StoreValues[K]) {
        saveError.clearField(key)
        form.setValue(key, value)
    }

    function setLogoFile(file: File | null) {
        saveError.clearField("logoUrl")
        uploadError.clearField("file")
        form.setValue("logoFile", file)
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        try {
            const uploaded = form.values.logoFile
                ? await upload.mutateAsync({ data: { file: form.values.logoFile } })
                : null
            const nextLogoUrl = uploaded?.url ?? form.values.logoUrl
            save.mutate({
                data: {
                    complete: true,
                    storeSlug: form.values.storeSlug,
                    storeTheme: form.values.storeTheme,
                    ...(nextLogoUrl.trim()
                        ? { logoUrl: nextLogoUrl.trim() }
                        : {}),
                    brandColor: form.values.brandColor,
                    ...(form.values.storeDescription.trim()
                        ? {
                              storeDescription:
                                  form.values.storeDescription.trim(),
                          }
                        : {}),
                },
            })
        } catch {
            return
        }
    }

    return {
        ...form,
        setValue,
        setLogoFile,
        setSlug: (value: string) => setValue("storeSlug", slugify(value, 63)),
        submit,
        skip: () => navigation.skip(),
        skipPending: navigation.skipPending,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: save.isPending || upload.isPending,
        fieldErrors: saveError.fieldErrors,
        uploadFieldErrors: uploadError.fieldErrors,
        formErrors: [
            saveError.formError,
            uploadError.formError,
            navigation.skipError?.message ?? null,
        ],
    }
}

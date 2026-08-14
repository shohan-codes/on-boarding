"use client"

import type { FormEvent } from "react"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type { SavePreferencesRequest } from "@/features/onboarding/api"
import {
    OfferingTypeValue,
    OperatingModeValue,
    onboardingApi,
    type OfferingType,
    type OnboardingData,
    type OperatingMode,
} from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { parseDelimitedValues } from "@workspace/react/lib/string"
import { useHydratedFormState } from "@workspace/react/hooks/use-hydrated-form-state"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

export type PreferencesValues = {
    operatingMode: OperatingMode
    offeringType: OfferingType
    estimatedProductCount: string
    sellingChannels: string
    existingStoreUrl: string
    primaryGoal: string
}

type PreferencesField = keyof PreferencesValues & keyof SavePreferencesRequest

const initialValues: PreferencesValues = {
    operatingMode: OperatingModeValue.ONLINE_ONLY,
    offeringType: OfferingTypeValue.PRODUCTS,
    estimatedProductCount: "10",
    sellingChannels: "",
    existingStoreUrl: "",
    primaryGoal: "",
}

function fromOnboarding(data: OnboardingData): PreferencesValues {
    return {
        operatingMode: data.operatingMode ?? OperatingModeValue.ONLINE_ONLY,
        offeringType: data.offeringType ?? OfferingTypeValue.PRODUCTS,
        estimatedProductCount: String(data.estimatedProductCount ?? 10),
        sellingChannels: data.sellingChannels.join(", "),
        existingStoreUrl: data.existingStoreUrl ?? "",
        primaryGoal: data.primaryGoal ?? "",
    }
}

export function usePreferencesStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const form = useHydratedFormState(query.data, initialValues, fromOnboarding)
    const save = onboardingApi.useSavePreferences({
        mutation: { onSuccess: navigation.continueWith },
    })
    const error = useApiErrorState<SavePreferencesRequest>(save.error)

    function setValue<K extends PreferencesField>(
        key: K,
        value: PreferencesValues[K]
    ) {
        error.clearField(key)
        form.setValue(key, value)
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const values = form.values
        save.mutate({
            data: {
                complete: true,
                operatingMode: values.operatingMode,
                offeringType: values.offeringType,
                estimatedProductCount: Number(values.estimatedProductCount),
                sellingChannels: parseDelimitedValues(values.sellingChannels),
                ...(values.existingStoreUrl.trim()
                    ? { existingStoreUrl: values.existingStoreUrl.trim() }
                    : {}),
                primaryGoal: values.primaryGoal,
            },
        })
    }

    return {
        ...form,
        setValue,
        submit,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: save.isPending,
        fieldErrors: error.fieldErrors,
        formError: error.formError,
    }
}

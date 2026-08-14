"use client"

import type { FormEvent } from "react"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type { SaveBusinessRequest } from "@/features/onboarding/api"
import { onboardingApi, type OnboardingData } from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { useHydratedFormState } from "@workspace/react/hooks/use-hydrated-form-state"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

type BusinessValues = {
    businessName: string
    industry: string
    businessEmail: string
    businessPhone: string
    country: string
    currency: string
    timeZone: string
}

type BusinessField = keyof BusinessValues & keyof SaveBusinessRequest

const initialValues: BusinessValues = {
    businessName: "",
    industry: "",
    businessEmail: "",
    businessPhone: "",
    country: "",
    currency: "",
    timeZone: "",
}

function fromOnboarding(data: OnboardingData): BusinessValues {
    return {
        businessName: data.businessName ?? "",
        industry: data.industry ?? "",
        businessEmail: data.businessEmail ?? "",
        businessPhone: data.businessPhone ?? "",
        country: data.country ?? "",
        currency: data.currency ?? "",
        timeZone:
            data.timeZone ??
            Intl.DateTimeFormat().resolvedOptions().timeZone ??
            "",
    }
}

export function useBusinessStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const form = useHydratedFormState(query.data, initialValues, fromOnboarding)
    const save = onboardingApi.useSaveBusiness({
        mutation: { onSuccess: navigation.continueWith },
    })
    const error = useApiErrorState<SaveBusinessRequest>(save.error)

    function setValue<K extends BusinessField>(key: K, value: BusinessValues[K]) {
        error.clearField(key)
        form.setValue(key, value)
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        save.mutate({ data: { complete: true, ...form.values } })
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

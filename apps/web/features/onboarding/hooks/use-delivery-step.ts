"use client"

import type { FormEvent } from "react"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type { SaveDeliveryRequest } from "@/features/onboarding/api"
import {
    OfferingTypeValue,
    onboardingApi,
    type OnboardingData,
} from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { parseDelimitedValues } from "@workspace/react/lib/string"
import { useHydratedFormState } from "@workspace/react/hooks/use-hydrated-form-state"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

type DeliveryValues = {
    shippingOrigin: string
    supportedDeliveryAreas: string
    standardDeliveryCharge: string
    freeDeliveryThreshold: string
    localPickup: boolean
    estimatedDeliveryTime: string
}

type DeliveryField = keyof DeliveryValues & keyof SaveDeliveryRequest

const initialValues: DeliveryValues = {
    shippingOrigin: "",
    supportedDeliveryAreas: "",
    standardDeliveryCharge: "",
    freeDeliveryThreshold: "",
    localPickup: false,
    estimatedDeliveryTime: "",
}

function fromOnboarding(data: OnboardingData): DeliveryValues {
    return {
        shippingOrigin: data.shippingOrigin ?? "",
        supportedDeliveryAreas: data.supportedDeliveryAreas.join(", "),
        standardDeliveryCharge:
            data.standardDeliveryCharge == null
                ? ""
                : String(data.standardDeliveryCharge),
        freeDeliveryThreshold:
            data.freeDeliveryThreshold == null
                ? ""
                : String(data.freeDeliveryThreshold),
        localPickup: data.localPickup,
        estimatedDeliveryTime: data.estimatedDeliveryTime ?? "",
    }
}

export function useDeliveryStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const form = useHydratedFormState(query.data, initialValues, fromOnboarding)
    const save = onboardingApi.useSaveDelivery({
        mutation: { onSuccess: navigation.continueWith },
    })
    const saveError = useApiErrorState<SaveDeliveryRequest>(save.error)

    function setValue<K extends DeliveryField>(
        key: K,
        value: DeliveryValues[K]
    ) {
        saveError.clearField(key)
        form.setValue(key, value)
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const values = form.values
        save.mutate({
            data: {
                complete: true,
                shippingOrigin: values.shippingOrigin,
                supportedDeliveryAreas: parseDelimitedValues(
                    values.supportedDeliveryAreas
                ),
                standardDeliveryCharge: Number(values.standardDeliveryCharge),
                ...(values.freeDeliveryThreshold.trim()
                    ? {
                          freeDeliveryThreshold: Number(
                              values.freeDeliveryThreshold
                          ),
                      }
                    : {}),
                localPickup: values.localPickup,
                estimatedDeliveryTime: values.estimatedDeliveryTime,
            },
        })
    }

    function skip() {
        if (query.data?.offeringType === OfferingTypeValue.SERVICES) {
            navigation.skip()
            return
        }

        const confirmed = window.confirm(
            "Skip delivery only if you sell digital products or services and do not need physical delivery. Continue?"
        )
        if (confirmed) navigation.skip(true)
    }

    return {
        ...form,
        setValue,
        submit,
        skip,
        skipPending: navigation.skipPending,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: save.isPending,
        fieldErrors: saveError.fieldErrors,
        formErrors: [saveError.formError, navigation.skipError?.message ?? null],
    }
}

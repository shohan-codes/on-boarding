"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"

import { childErrorMessage } from "@workspace/react/lib/form-errors"
import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type { SavePaymentsRequest } from "@/features/onboarding/api"
import {
    PaymentMethodTypeValue,
    onboardingApi,
    type PaymentMethod,
} from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

type PaymentState = Partial<
    Record<PaymentMethod["key"], { enabled: boolean; accountReference: string }>
>

export function usePaymentsStep(currentStep: OnboardingStep) {
    const onboarding = useOnboardingRoute(currentStep)
    const available = onboardingApi.useAvailablePaymentMethods()
    const navigation = useOnboardingNavigation(currentStep)
    const initialized = useRef(false)
    const [paymentState, setPaymentState] = useState<PaymentState>({})

    useEffect(() => {
        if (!onboarding.data || initialized.current) return
        setPaymentState(
            Object.fromEntries(
                onboarding.data.paymentDrafts.map((method) => [
                    method.key,
                    {
                        enabled: method.enabled,
                        accountReference: method.accountReference ?? "",
                    },
                ])
            )
        )
        initialized.current = true
    }, [onboarding.data])

    const save = onboardingApi.useSavePayments({
        mutation: { onSuccess: navigation.continueWith },
    })
    const saveError = useApiErrorState<SavePaymentsRequest>(save.error)
    const methods = useMemo(() => available.data ?? [], [available.data])
    const selectedMethods = methods.filter(
        (method) => paymentState[method.key]?.enabled
    )
    const paymentErrorNode = saveError.fieldErrors.paymentMethods
    const paymentErrors = Array.isArray(paymentErrorNode)
        ? paymentErrorNode
        : []

    function selectedIndex(key: PaymentMethod["key"]) {
        return selectedMethods.findIndex((method) => method.key === key)
    }

    function setEnabled(key: PaymentMethod["key"], enabled: boolean) {
        const index = selectedIndex(key)
        if (index >= 0) saveError.clearArrayItem("paymentMethods", index)

        setPaymentState((state) => ({
            ...state,
            [key]: {
                enabled,
                accountReference: state[key]?.accountReference ?? "",
            },
        }))
    }

    function setAccountReference(
        key: PaymentMethod["key"],
        accountReference: string
    ) {
        const index = selectedIndex(key)
        if (index >= 0) {
            saveError.clearArrayField(
                "paymentMethods",
                index,
                "accountReference"
            )
        }

        setPaymentState((state) => ({
            ...state,
            [key]: {
                enabled: state[key]?.enabled ?? true,
                accountReference,
            },
        }))
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        save.mutate({
            data: {
                complete: true,
                paymentMethods: selectedMethods.map((method) => ({
                    key: method.key,
                    type: method.type,
                    ...(method.type === PaymentMethodTypeValue.PROVIDER
                        ? { providerKey: method.key }
                        : {}),
                    ...(paymentState[method.key]?.accountReference.trim()
                        ? {
                              accountReference:
                                  paymentState[
                                      method.key
                                  ]!.accountReference.trim(),
                          }
                        : {}),
                    enabled: true,
                })),
            },
        })
    }

    const availableError = available.isError ? available.error.message : null

    return {
        methods,
        paymentState,
        setEnabled,
        setAccountReference,
        enabledCount: selectedMethods.length,
        paymentError: (key: PaymentMethod["key"]) => {
            const index = selectedIndex(key)
            const error = index < 0 ? undefined : paymentErrors[index]
            return error && typeof error === "object" && !Array.isArray(error)
                ? error
                : undefined
        },
        submit,
        skip: () => navigation.skip(),
        skipPending: navigation.skipPending,
        loading: onboarding.isPending || available.isPending,
        loadError: onboarding.isError
            ? onboarding.error.message
            : availableError,
        retry: () => {
            void onboarding.refetch()
            void available.refetch()
        },
        pending: save.isPending,
        formErrors: [
            saveError.formError,
            childErrorMessage(paymentErrorNode),
            navigation.skipError?.message ?? null,
        ],
    }
}

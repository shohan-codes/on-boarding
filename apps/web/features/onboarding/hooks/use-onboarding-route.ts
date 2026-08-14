"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

import { useAuthStore } from "@/store/auth-store"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { getNextStep, onboardingPath, STEPS } from "@/features/onboarding/config/steps"
import {
    OnboardingStatusValue,
    onboardingApi,
    type OnboardingData,
} from "@/features/onboarding/api"
import {
    mergeOnboardingPatch,
    type OnboardingPatch,
} from "@/features/onboarding/onboarding-cache"

export function useOnboardingRoute(currentStep?: OnboardingStep) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const clearSession = useAuthStore((state) => state.clearSession)
    const query = onboardingApi.useQuery()
    const settingsMode = searchParams.get("mode") === "settings"

    useEffect(() => {
        // Server 401 wins over stale local auth.
        if (query.error?.status === 401) {
            clearSession()
            router.replace("/login")
            return
        }

        if (!query.data || !currentStep || settingsMode) return

        // Completed owners should not re-enter onboarding.
        if (query.data.status === OnboardingStatusValue.COMPLETED && query.data.dashboardPath) {
            router.replace(query.data.dashboardPath)
            return
        }

        const savedStep = STEPS.find(
            (step) => step.apiStep === query.data.currentStep
        )
        // Server progress wins over bookmarked future steps.
        if (savedStep && currentStep.order > savedStep.order) {
            router.replace(onboardingPath(query.data.currentStep))
        }
    }, [clearSession, currentStep, query.data, query.error, router, settingsMode])

    return query
}

export function useOnboardingNavigation(currentStep: OnboardingStep) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const queryClient = useQueryClient()
    const nextStep = getNextStep(currentStep)
    const settingsStoreId =
        searchParams.get("mode") === "settings"
            ? searchParams.get("storeId")
            : null

    const storeResponse = (data: OnboardingPatch) => {
        queryClient.setQueryData<OnboardingData>(
            onboardingApi.queryKey(),
            (current) => mergeOnboardingPatch(current, data)
        )
    }

    const continueWith = (data: OnboardingPatch) => {
        storeResponse(data)
        // Settings edits return to the existing store.
        if (settingsStoreId) {
            router.push(`/dashboard/${settingsStoreId}`)
            return
        }
        if (nextStep) router.push(`/${nextStep.name}`)
    }

    const skip = onboardingApi.useSkipStep({
        mutation: {
            onSuccess: (data) => continueWith(data),
        },
    })

    return {
        continueWith,
        storeResponse,

        skip: (confirmNoPhysicalDelivery = false) =>
            skip.mutate({
                step: currentStep.apiStep,
                data: { confirmNoPhysicalDelivery },
            }),
        skipPending: skip.isPending,
        skipError: skip.error,
    }
}

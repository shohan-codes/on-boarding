"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import type { FormEvent } from "react"

import { onboardingApi } from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import { useOnboardingRoute } from "@/features/onboarding/hooks/use-onboarding-route"

export function useReviewStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const router = useRouter()
    const queryClient = useQueryClient()
    const complete = onboardingApi.useComplete({
        mutation: {
            onSuccess: (result) => {
                void queryClient.invalidateQueries({
                    queryKey: onboardingApi.queryKey(),
                })
                router.replace(result.dashboardPath)
            },
        },
    })

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        complete.mutate({ data: {} })
    }

    return {
        data: query.data,
        submit,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: complete.isPending,
        fieldErrors: {},
        formError: complete.error?.message ?? null,
    }
}

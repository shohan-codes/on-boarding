"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import {
    authApi,
    type LoginRequest,
    type RegisterRequest,
} from "@/features/auth/api"
import type { FormErrors } from "@workspace/react/lib/form-errors"
import {
    OnboardingStatusValue,
    onboardingApi,
    type OnboardingData,
} from "@/features/onboarding/api"
import { onboardingPath } from "@/features/onboarding/config/steps"
import { useAuthStore } from "@/store/auth-store"

export type AuthMode = "login" | "register"

type AuthValues = {
    name: string
    email: string
    password: string
}

export function useAuthForm() {
    const router = useRouter()
    const hydrated = useAuthStore((state) => state.hydrated)
    const accessToken = useAuthStore((state) => state.accessToken)
    const setSession = useAuthStore((state) => state.setSession)
    const [mode, setMode] = useState<AuthMode>("register")
    const [values, setValues] = useState<AuthValues>({
        name: "",
        email: "",
        password: "",
    })

    const login = authApi.useLogin({
        mutation: { onSuccess: (session) => void finishAuthentication(session) },
    })
    const register = authApi.useRegister({
        mutation: { onSuccess: (session) => void finishAuthentication(session) },
    })
    const loginError = useApiErrorState<LoginRequest>(login.error)
    const registerError = useApiErrorState<RegisterRequest>(register.error)

    async function finishAuthentication(session: {
        accessToken: string
        user: Parameters<typeof setSession>[1]
    }) {
        setSession(session.accessToken, session.user)

        try {
            router.replace(onboardingDestination(await onboardingApi.get()))
        } catch {
            router.replace("/business")
        }
    }

    useEffect(() => {
        if (!hydrated || !accessToken) return
        void onboardingApi
            .get()
            .then((onboarding) => router.replace(onboardingDestination(onboarding)))
            .catch(() => undefined)
    }, [accessToken, hydrated, router])

    function setValue<K extends keyof AuthValues>(key: K, value: AuthValues[K]) {
        if (mode === "register") {
            registerError.clearField(key)
        } else if (key !== "name") {
            loginError.clearField(key)
        }
        setValues((current) => ({ ...current, [key]: value }))
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (mode === "register") {
            register.mutate({ data: values })
            return
        }

        login.mutate({
            data: { email: values.email, password: values.password },
        })
    }

    function toggleMode() {
        login.reset()
        register.reset()
        setMode((current) => (current === "register" ? "login" : "register"))
    }

    const error = mode === "register" ? registerError : loginError
    const fieldErrors: FormErrors<RegisterRequest> = error.fieldErrors

    return {
        mode,
        values,
        setValue,
        submit,
        toggleMode,
        pending: login.isPending || register.isPending,
        fieldErrors,
        formError: error.formError,
    }
}

function onboardingDestination(onboarding: OnboardingData) {
    return onboarding.status === OnboardingStatusValue.COMPLETED &&
        onboarding.dashboardPath
        ? onboarding.dashboardPath
        : onboardingPath(onboarding.currentStep)
}

"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { useAuthStore } from "@/store/auth-store"

export function useAuthSession() {
    const router = useRouter()
    const queryClient = useQueryClient()
    const user = useAuthStore((state) => state.user)
    const clearSession = useAuthStore((state) => state.clearSession)

    return {
        user,

        logout: () => {
            clearSession()
            queryClient.clear()
            router.replace("/login")
        },
    }
}

export function useAuthGuard() {
    const router = useRouter()
    const hydrated = useAuthStore((state) => state.hydrated)
    const accessToken = useAuthStore((state) => state.accessToken)

    useEffect(() => {
        if (hydrated && !accessToken) router.replace("/login")
    }, [accessToken, hydrated, router])

    return hydrated && Boolean(accessToken)
}

"use client"

import { createSessionStore } from "@workspace/react/hooks/create-session-store"

import { authApi, type AuthUser } from "@/features/auth/api"

export const useAuthStore = createSessionStore<AuthUser>({
    storageKey: "commerce-owner-session",
})

authApi.configureToken(() => useAuthStore.getState().accessToken)

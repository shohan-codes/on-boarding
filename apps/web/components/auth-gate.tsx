"use client"

import type { ReactNode } from "react"

import { AccessGate } from "@workspace/react/components/custom/access-gate"
import { LoadingState } from "@workspace/react/components/custom/async-state"

import { useAuthGuard } from "@/features/auth/hooks/use-auth-session"

export function AuthGate({ children }: { children: ReactNode }) {
    const authenticated = useAuthGuard()

    return (
        <AccessGate
            allowed={authenticated}
            fallback={
                <LoadingState
                    label="Loading your setup…"
                    className="min-h-dvh bg-muted/40"
                />
            }
        >
            {children}
        </AccessGate>
    )
}

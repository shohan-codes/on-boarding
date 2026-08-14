"use client"

import { RiLogoutBoxLine, RiQuestionLine, RiStore2Line } from "@remixicon/react"
import { useAuthSession } from "@/features/auth/hooks/use-auth-session"
import { Button } from "@workspace/react/components/shadcn/button"

export function Header() {
    const { user, logout } = useAuthSession()

    return (
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-5 sm:px-8">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
                <span className="grid size-6 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <RiStore2Line className="size-3.5" />
                </span>
                <span>Commerce Setup</span>
            </div>

            <div className="flex items-center text-xs text-muted-foreground">
                {user?.email ? (
                    <span className="hidden px-4 sm:inline">{user.email}</span>
                ) : null}
                <span className="hidden h-4 w-px bg-border sm:block" />
                <Button type="button" variant="ghost" size="sm" className="px-3">
                    <RiQuestionLine className="size-3.5" />
                    <span className="hidden sm:inline">Help</span>
                </Button>
                <span className="h-4 w-px bg-border" />
                <Button type="button" variant="ghost" size="sm" className="ps-3 pe-0" onClick={logout}>
                    <RiLogoutBoxLine className="size-3.5" />
                    <span className="hidden sm:inline">Log out</span>
                </Button>
            </div>
        </header>
    )
}

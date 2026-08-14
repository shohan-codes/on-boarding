"use client"

import {
    RiArrowRightUpLine,
    RiCheckLine,
    RiCheckboxCircleLine,
    RiLoader4Line,
    RiLogoutBoxLine,
    RiSettings3Line,
    RiStore2Line,
} from "@remixicon/react"
import { Badge } from "@workspace/react/components/shadcn/badge"
import { Button } from "@workspace/react/components/shadcn/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@workspace/react/components/shadcn/card"
import { Progress } from "@workspace/react/components/shadcn/progress"
import { cn } from "@workspace/react/lib/utils"
import Link from "next/link"

import { ErrorMessage } from "@workspace/react/components/custom/error-message"
import { LoadingState, RetryErrorState } from "@workspace/react/components/custom/async-state"
import { AuthGate } from "@/components/auth-gate"
import { InputField } from "@workspace/react/components/custom/form-field"
import {
    ChecklistKeyValue,
    ChecklistStatusValue,
    type ChecklistKey,
    type ChecklistStatus,
} from "@/features/dashboard/api"
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard"

const storefrontBaseUrl =
    process.env.NEXT_PUBLIC_STOREFRONT_BASE_URL ?? "your-store-domain"

const specialActionChecklistKeys: ChecklistKey[] = [
    ChecklistKeyValue.CONNECT_CUSTOM_DOMAIN,
    ChecklistKeyValue.CONFIGURE_TAXES,
    ChecklistKeyValue.PLACE_TEST_ORDER,
    ChecklistKeyValue.PUBLISH_STORE,
]

const dismissibleChecklistKeys: ChecklistKey[] = [
    ChecklistKeyValue.CONNECT_CUSTOM_DOMAIN,
    ChecklistKeyValue.INVITE_TEAM_MEMBERS,
]

export function DashboardView({ storeId }: { storeId: string }) {
    return <DashboardScreen storeId={storeId} />
}

function DashboardScreen({ storeId }: { storeId: string }) {
    const state = useDashboard(storeId)

    if (state.loading) {
        return (
            <AuthGate>
                <LoadingState label="Loading saved progress…" />
            </AuthGate>
        )
    }

    if (state.loadError) {
        return (
            <AuthGate>
                <RetryErrorState
                    title="We couldn't load your setup"
                    message={state.loadError}
                    onRetry={state.retry}
                />
            </AuthGate>
        )
    }
    if (!state.data) return null

    return (
        <AuthGate>
            <main className="min-h-dvh bg-muted/40">
                <DashboardHeader storeId={storeId} state={state} />
                <DashboardBody storeId={storeId} state={state} />
            </main>
        </AuthGate>
    )
}

type DashboardState = ReturnType<typeof useDashboard>

function DashboardHeader({
    storeId,
    state,
}: {
    storeId: string
    state: DashboardState
}) {
    const data = state.data
    if (!data) return null

    return (
        <header className="border-b border-border bg-background">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
                        <RiStore2Line className="size-4" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold">{data.store.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {storefrontBaseUrl}/{data.store.slug}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                        {state.user?.email}
                    </span>
                    {state.storefrontPublished ? (
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="hidden sm:inline-flex"
                        >
                            <Link href={`/store/${data.store.slug}`}>
                                <RiArrowRightUpLine /> Storefront
                            </Link>
                        </Button>
                    ) : null}
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/settings?storeId=${storeId}`}>
                            <RiSettings3Line /> Settings
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={state.logout}
                        aria-label="Log out"
                    >
                        <RiLogoutBoxLine />
                    </Button>
                </div>
            </div>
        </header>
    )
}

function DashboardBody({
    storeId,
    state,
}: {
    storeId: string
    state: DashboardState
}) {
    const data = state.data
    if (!data) return null

    return (
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
                <div>
                    <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                        Launch readiness
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                        Finish the last details before launch
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                        Your store exists and the trial is active. This checklist
                        stays visible until launch-critical configuration is complete
                        or intentionally deferred.
                    </p>
                    <ChecklistCard storeId={storeId} state={state} />
                </div>
                <ReadinessSidebar state={state} />
            </div>
        </div>
    )
}

function ChecklistCard({
    storeId,
    state,
}: {
    storeId: string
    state: DashboardState
}) {
    const data = state.data
    if (!data) return null

    return (
        <Card className="mt-8">
            <CardHeader>
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <CardTitle>Setup checklist</CardTitle>
                        <CardDescription className="mt-1.5">
                            {data.completedItems} of {data.totalItems} items complete
                            or deferred
                        </CardDescription>
                    </div>
                    <span className="text-sm font-semibold">{state.progress}%</span>
                </div>
                <Progress value={state.progress} className="mt-3" />
            </CardHeader>
            <CardContent className="space-y-2">
                {data.checklist.map((item) => (
                    <ChecklistRow
                        key={item.key}
                        item={item}
                        storeId={storeId}
                        state={state}
                    />
                ))}
                {[...new Set(state.errors.filter(Boolean))].map((error) => (
                    <ErrorMessage key={error} className="mt-4">{error}</ErrorMessage>
                ))}
            </CardContent>
        </Card>
    )
}

function ChecklistRow({
    item,
    storeId,
    state,
}: {
    item: {
        key: ChecklistKey
        label: string
        description: string
        status: ChecklistStatus
        href: string
    }
    storeId: string
    state: DashboardState
}) {
    const done = item.status === ChecklistStatusValue.COMPLETED || item.status === ChecklistStatusValue.DISMISSED
    const hasSpecialAction = specialActionChecklistKeys.includes(item.key)
    const dismissible = dismissibleChecklistKeys.includes(item.key)
    const pending = state.updatePendingKey === item.key

    return (
        <div className="rounded-2xl border border-border p-4">
            <div className="flex items-start gap-3">
                <span
                    className={cn(
                        "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground",
                        done && "bg-primary text-primary-foreground"
                    )}
                >
                    {done ? (
                        <RiCheckLine className="size-4" />
                    ) : (
                        <RiCheckboxCircleLine className="size-4" />
                    )}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm font-semibold">{item.label}</h2>
                                {item.status === ChecklistStatusValue.DISMISSED ? (
                                    <Badge variant="outline">Deferred</Badge>
                                ) : null}
                            </div>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {item.description}
                            </p>
                        </div>
                        {!done && !hasSpecialAction ? (
                            <Button asChild variant="outline" size="sm">
                                <Link href={`${item.href}?storeId=${storeId}`}>
                                    Configure <RiArrowRightUpLine />
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                    <ChecklistActions item={item} done={done} state={state} />
                    {!done && dismissible ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="mt-3"
                            disabled={pending}
                            onClick={ () =>
                                state.setChecklistStatus(item.key, ChecklistStatusValue.DISMISSED)
                            }
                        >
                            Defer for now
                        </Button>
                    ) : null}
                </div>
            </div>
        </div>
    )
}

function ChecklistActions({
    item,
    done,
    state,
}: {
    item: { key: ChecklistKey }
    done: boolean
    state: DashboardState
}) {
    if (done) return null
    const pending = state.updatePendingKey === item.key

    if (item.key === ChecklistKeyValue.CONNECT_CUSTOM_DOMAIN) {
        return (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
                <InputField
                    id="custom-domain"
                    type="url"
                    label="Custom domain"
                    value={state.customDomain}
                    onChange={ (event) => state.setCustomDomain(event.target.value)}
                    error={state.fieldErrors.customDomain}
                    placeholder="https://shop.example.com"
                    className="flex-1"
                />
                <Button
                    type="button"
                    size="sm"
                    className="sm:mt-7"
                    disabled={!state.customDomain.trim() || pending}
                    onClick={ () => state.setChecklistStatus(item.key, ChecklistStatusValue.COMPLETED)}
                >
                    {pending ? <RiLoader4Line className="animate-spin" /> : null}
                    Connect
                </Button>
            </div>
        )
    }

    if (item.key === ChecklistKeyValue.CONFIGURE_TAXES) {
        return (
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                disabled={pending}
                onClick={ () => state.setChecklistStatus(item.key, ChecklistStatusValue.COMPLETED)}
            >
                {pending ? <RiLoader4Line className="animate-spin" /> : null}
                Mark reviewed
            </Button>
        )
    }

    if (item.key === ChecklistKeyValue.PLACE_TEST_ORDER) {
        return (
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                disabled={state.testOrderPending}
                onClick={state.runTestOrder}
            >
                {state.testOrderPending ? (
                    <RiLoader4Line className="animate-spin" />
                ) : null}
                Run test order
            </Button>
        )
    }

    if (item.key === ChecklistKeyValue.PUBLISH_STORE) {
        return (
            <Button
                type="button"
                size="sm"
                className="mt-3"
                disabled={state.publishPending}
                onClick={state.publishStore}
            >
                {state.publishPending ? (
                    <RiLoader4Line className="animate-spin" />
                ) : null}
                Publish storefront
            </Button>
        )
    }

    return null
}

function ReadinessSidebar({ state }: { state: DashboardState }) {
    const data = state.data
    if (!data) return null

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Store readiness</CardTitle>
                    <CardDescription>
                        Current operational signals from your saved configuration.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <ReadinessRow
                        label="Paid orders"
                        ready={data.readyToProcessPaidOrders}
                    />
                    <ReadinessRow label="Ready to publish" ready={data.readyToPublish} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Plan</CardTitle>
                    <CardDescription>
                        {data.store.trialEndsAt
                            ? `Trial ends ${new Date(data.store.trialEndsAt).toLocaleDateString()}`
                            : "Trial active"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Badge variant="outline" className="capitalize">
                        {data.store.trialPlan}
                    </Badge>
                </CardContent>
            </Card>
        </div>
    )
}

function ReadinessRow({ label, ready }: { label: string; ready: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 px-3 py-2.5 text-sm">
            <span>{label}</span>
            <Badge
                variant="outline"
                className={cn(ready && "bg-primary text-primary-foreground")}
            >
                {ready ? "Ready" : "Needs setup"}
            </Badge>
        </div>
    )
}

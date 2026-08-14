"use client"

import {
    RiBankCardLine,
    RiCheckLine,
    RiPaletteLine,
    RiShoppingBag3Line,
    RiTeamLine,
    RiTruckLine,
} from "@remixicon/react"
import { Badge } from "@workspace/react/components/shadcn/badge"
import { Button } from "@workspace/react/components/shadcn/button"
import Link from "next/link"

import {
    OnboardingStatusValue,
    OnboardingStepValue,
    type OnboardingStepStatus,
} from "@/features/onboarding/api"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { useReviewStep } from "@/features/onboarding/hooks/use-review-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepEight({ currentStep }: { currentStep: OnboardingStep }) {
    return <ReviewStep currentStep={currentStep} />
}

function ReviewStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useReviewStep(currentStep)

    return (
        <OnboardingStepFrame
            currentStep={currentStep}
            loading={state.loading}
            loadError={state.loadError}
            onRetry={state.retry}
            form={currentStep.name}
            pending={state.pending}
            submitLabel="Create store"
            hideNavigation={Boolean(
                state.data?.status === OnboardingStatusValue.COMPLETED && state.data.dashboardPath
            )}
            errors={[state.formError]}
        >
            {state.data ? (
                <ReviewContent currentStep={currentStep} state={state} />
            ) : null}
        </OnboardingStepFrame>
    )
}

type ReviewState = ReturnType<typeof useReviewStep>

function ReviewContent({
    currentStep,
    state,
}: {
    currentStep: OnboardingStep
    state: ReviewState
}) {
    const data = state.data
    if (!data) return null

    if (data.status === OnboardingStatusValue.COMPLETED && data.dashboardPath) {
        return <CompletedStoreCard dashboardPath={data.dashboardPath} />
    }

    const paymentsReady = data.paymentDrafts.some((method) => method.enabled)
    const deliveryStatus = stepStatus(
        data.steps.find((step) => step.step === OnboardingStepValue.DELIVERY)?.status
    )
    const storefrontStatus = stepStatus(
        data.steps.find((step) => step.step === OnboardingStepValue.STORE)?.status
    )

    return (
        <OnboardingForm
            id={currentStep.name}
            onSubmit={state.submit}
            className="space-y-4"
        >
            <ReviewCard
                icon={RiPaletteLine}
                title="Business & storefront"
                href="/business"
                lines={[
                    data.businessName ?? "Business name missing",
                    `${data.country ?? "—"} · ${data.currency ?? "—"} · ${data.timeZone ?? "—"}`,
                    `Storefront: ${storefrontStatus}`,
                    data.storeSlug
                        ? `URL: ${data.storeSlug}`
                        : "Store URL will be generated from the business name",
                ]}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <ReviewCard
                    icon={RiShoppingBag3Line}
                    title="Products"
                    href="/products"
                    lines={[
                        `${data.productDrafts.length} product${data.productDrafts.length === 1 ? "" : "s"} prepared`,
                        data.productSetupMethod
                            ? `Setup: ${humanize(data.productSetupMethod)}`
                            : "Not configured",
                    ]}
                />
                <ReviewCard
                    icon={RiBankCardLine}
                    title="Payments"
                    href="/payments"
                    status={paymentsReady ? "ready" : "needs attention"}
                    lines={[
                        paymentsReady
                            ? `${data.paymentDrafts.filter((method) => method.enabled).length} usable method(s)`
                            : "Paid orders will not be ready until a payment method is enabled.",
                    ]}
                />
                <ReviewCard
                    icon={RiTruckLine}
                    title="Delivery"
                    href="/delivery"
                    lines={
                        data.deliveryRequired
                            ? [
                                  `Status: ${deliveryStatus}`,
                                  data.shippingOrigin
                                      ? `Origin: ${data.shippingOrigin}`
                                      : "No shipping origin saved",
                              ]
                            : [
                                  "Delivery is not required for the current digital/service setup.",
                              ]
                    }
                />
                <ReviewCard
                    icon={RiTeamLine}
                    title="Team"
                    href="/team"
                    lines={[
                        `${data.invitations.length} invitation${data.invitations.length === 1 ? "" : "s"} prepared`,
                    ]}
                />
            </div>
            <div className="rounded-2xl bg-muted/50 p-4 text-sm leading-6 text-muted-foreground">
                Creating the store assigns you as owner, creates the initial
                owner/manager/staff roles, activates a trial, persists the saved
                setup, and starts the dashboard launch checklist.
            </div>
        </OnboardingForm>
    )
}

function CompletedStoreCard({ dashboardPath }: { dashboardPath: string }) {
    return (
        <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-6">
            <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                    <RiCheckLine />
                </span>
                <div>
                    <h2 className="font-semibold">Your store is already created</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Finalization is idempotent, so reopening this step does not
                        create duplicates.
                    </p>
                </div>
            </div>
            <Button asChild className="mt-5">
                <Link href={dashboardPath}>Open dashboard</Link>
            </Button>
        </div>
    )
}

function ReviewCard({
    icon: Icon,
    title,
    href,
    lines,
    status,
}: {
    icon: typeof RiPaletteLine
    title: string
    href: string
    lines: string[]
    status?: string
}) {
    return (
        <section className="rounded-2xl border border-border p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-xl bg-muted text-muted-foreground">
                        <Icon className="size-4" />
                    </span>
                    <h2 className="font-semibold">{title}</h2>
                </div>
                <Button asChild variant="ghost" size="sm">
                    <Link href={href}>Edit</Link>
                </Button>
            </div>
            {status ? (
                <Badge variant="outline" className="mt-3 capitalize">
                    {status}
                </Badge>
            ) : null}
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                {lines.map((line) => (
                    <p key={line}>{line}</p>
                ))}
            </div>
        </section>
    )
}

function stepStatus(status?: OnboardingStepStatus) {
    if (!status) return "pending"
    return humanize(status)
}

function humanize(value: string) {
    return value.toLowerCase().replaceAll("_", " ")
}

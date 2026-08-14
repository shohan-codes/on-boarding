import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { AuthGate } from "@/components/auth-gate"
import { Header } from "@/components/header"

import { getStep } from "@/features/onboarding/config/steps"
import { Sidebar } from "./sidebar"

type OnboardingLayoutProps = {
    children: ReactNode
    params: Promise<{ step: string }>
}

export default async function OnboardingLayout({ children, params }: OnboardingLayoutProps) {
    const { step: stepName } = await params
    const currentStep = getStep(stepName)

    if (!currentStep) notFound()

    return (
        <AuthGate>
            <main className="min-h-dvh bg-muted/40 p-4 sm:p-6 lg:p-8">
                <section className="mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-sm sm:min-h-[calc(100dvh-3rem)] lg:h-[calc(100dvh-4rem)] lg:min-h-0">
                    <Header />

                    <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.4fr)]">
                        <div className="hidden h-full p-5 lg:block">
                            <Sidebar currentStep={currentStep} />
                        </div>

                        {}
                        <div className="relative min-h-0 min-w-0">
                            <div className="h-full overflow-y-auto px-5 py-8 sm:px-10 lg:px-14 lg:py-12">
                                <div className="mx-auto flex min-h-full max-w-3xl flex-col">
                                    {children}
                                </div>
                            </div>

                            {}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-background" />
                        </div>
                    </div>
                </section>
            </main>
        </AuthGate>
    )
}

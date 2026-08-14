import {
    RiArrowRightUpLine,
    RiBankCardLine,
    RiBuilding2Line,
    RiPaletteLine,
    RiSettings3Line,
    RiShoppingBag3Line,
    RiTeamLine,
    RiTruckLine,
} from "@remixicon/react"
import { Button } from "@workspace/react/components/shadcn/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/react/components/shadcn/card"
import Link from "next/link"
import { redirect } from "next/navigation"

import { AuthGate } from "@/components/auth-gate"
import { Header } from "@/components/header"

const sections = [
    {
        key: "business",
        title: "Business information",
        description: "Business identity, contact details, country, currency, and time zone.",
        icon: RiBuilding2Line,
    },
    {
        key: "preferences",
        title: "Store preferences",
        description: "Operating model, offering type, selling channels, and primary goal.",
        icon: RiSettings3Line,
    },
    {
        key: "storefront",
        title: "Storefront",
        description: "Store URL, theme, logo, brand color, and description.",
        icon: RiPaletteLine,
    },
    {
        key: "products",
        title: "Products",
        description: "Review the onboarding product setup and add or import catalog data.",
        icon: RiShoppingBag3Line,
    },
    {
        key: "payments",
        title: "Payments",
        description: "Enable, disable, or reconnect supported payment methods.",
        icon: RiBankCardLine,
    },
    {
        key: "delivery",
        title: "Delivery",
        description: "Shipping origin, areas, charges, pickup, and delivery estimates.",
        icon: RiTruckLine,
    },
    {
        key: "team",
        title: "Team access",
        description: "Manage the invitations collected during onboarding.",
        icon: RiTeamLine,
    },
] as const

type SettingsIndexProps = {
    searchParams: Promise<{ storeId?: string }>
}

export default async function SettingsIndex({ searchParams }: SettingsIndexProps) {
    const { storeId } = await searchParams
    if (!storeId) redirect("/login")

    return (
        <AuthGate>
            <main className="min-h-dvh bg-muted/40 p-4 sm:p-6 lg:p-8">
                <section className="mx-auto min-h-[calc(100dvh-2rem)] w-full max-w-7xl overflow-hidden rounded-3xl border border-border bg-background shadow-sm sm:min-h-[calc(100dvh-3rem)] lg:min-h-[calc(100dvh-4rem)]">
                    <Header />
                    <div className="px-5 py-8 sm:px-10 lg:px-14 lg:py-12">
                        <div className="mx-auto max-w-4xl">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">Store settings</p>
                                    <h1 className="mt-2 text-3xl font-semibold tracking-tight">Edit onboarding configuration</h1>
                                    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                                        The setup information remains editable after onboarding. Saving a section updates the existing store instead of creating a new one.
                                    </p>
                                </div>
                                <Button asChild variant="outline">
                                    <Link href={`/dashboard/${storeId}`}>Back to dashboard</Link>
                                </Button>
                            </div>

                            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                {sections.map((section) => {
                                    const Icon = section.icon
                                    return (
                                        <Card key={section.key}>
                                            <CardHeader>
                                                <span className="grid size-9 place-items-center rounded-xl bg-muted text-muted-foreground">
                                                    <Icon className="size-4" />
                                                </span>
                                                <CardTitle className="mt-3">{section.title}</CardTitle>
                                                <CardDescription>{section.description}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/settings/${section.key}?storeId=${storeId}`}>
                                                        Edit <RiArrowRightUpLine />
                                                    </Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </AuthGate>
    )
}

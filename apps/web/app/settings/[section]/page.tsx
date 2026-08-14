import { redirect } from "next/navigation"

const onboardingTarget: Record<string, string> = {
    business: "/business",
    preferences: "/preferences",
    products: "/products",
    payments: "/payments",
    delivery: "/delivery",
    storefront: "/store",
    team: "/team",
}

type SettingsPageProps = {
    params: Promise<{ section: string }>
    searchParams: Promise<{ storeId?: string }>
}

export default async function SettingsPage({ params, searchParams }: SettingsPageProps) {
    const [{ section }, { storeId }] = await Promise.all([params, searchParams])
    const onboardingPath = onboardingTarget[section]

    if (onboardingPath) {
        redirect(`${onboardingPath}${storeId ? `?storeId=${storeId}&mode=settings` : ""}`)
    }

    if (storeId) {
        redirect(`/dashboard/${storeId}#checklist-${section}`)
    }

    redirect("/login")
}

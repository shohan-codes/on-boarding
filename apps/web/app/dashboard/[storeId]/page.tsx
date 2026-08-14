import { DashboardView } from "./view"

type DashboardPageProps = {
    params: Promise<{ storeId: string }>
}

export default async function DashboardPage({ params }: DashboardPageProps) {
    const { storeId } = await params
    return <DashboardView storeId={storeId} />
}

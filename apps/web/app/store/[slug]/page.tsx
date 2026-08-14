import { StorefrontView } from "./view"

type StorefrontPageProps = {
    params: Promise<{ slug: string }>
}

export default async function StorefrontPage({ params }: StorefrontPageProps) {
    const { slug } = await params
    return <StorefrontView slug={slug} />
}

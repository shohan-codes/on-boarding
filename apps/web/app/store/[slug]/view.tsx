"use client"

import { RiLoader4Line, RiShoppingBag3Line, RiStore2Line } from "@remixicon/react"
import { Box } from "@workspace/react/components/custom/box"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/react/components/shadcn/card"

import { resolveMediaUrl } from "@/lib/media"
import type { StorefrontData } from "@/features/storefront/api"
import { useStorefront } from "@/features/storefront/hooks/use-storefront"

export function StorefrontView({ slug }: { slug: string }) {
    return <StorefrontScreen slug={slug} />
}

function StorefrontScreen({ slug }: { slug: string }) {
    const query = useStorefront(slug)

    if (query.isPending) {
        return (
            <main className="grid min-h-dvh place-items-center bg-muted/30">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <RiLoader4Line className="size-4 animate-spin" />
                    Loading storefront…
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-dvh bg-muted/30">
            <Box
                query={query}
                errorMessage="This storefront is unavailable or has not been published yet."
                emptyTitle="Storefront unavailable"
                emptyDescription="The store could not be loaded."
            >
                {query.data ? <PublishedStorefront data={query.data} /> : null}
            </Box>
        </main>
    )
}

function PublishedStorefront({ data }: { data: StorefrontData }) {
    const logoUrl = resolveMediaUrl(data.logoUrl)

    return (
        <>
            <header className="border-b border-border bg-background">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-5 sm:px-8">
                    {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- uploaded/external image hosts are runtime data.
                        <img src={logoUrl} alt="" className="size-11 rounded-2xl border border-border object-cover" />
                    ) : (
                        <span
                            className="grid size-11 place-items-center rounded-2xl text-white"
                            style={{ backgroundColor: data.brandColor ?? "var(--primary)" }}
                        >
                            <RiStore2Line className="size-5" />
                        </span>
                    )}
                    <div>
                        <Box.h1 className="font-semibold">{data.name}</Box.h1>
                        {data.description ? (
                            <Box.p className="mt-1 text-sm text-muted-foreground">{data.description}</Box.p>
                        ) : null}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
                <div className="mb-6 flex items-center gap-2">
                    <RiShoppingBag3Line className="size-4 text-muted-foreground" />
                    <Box.h2 className="text-lg font-semibold">Products</Box.h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.products.map((product) => {
                        const imageUrl = resolveMediaUrl(product.imageUrl)
                        return (
                            <Card key={product.id} className="overflow-hidden">
                                {imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- uploaded/external image hosts are runtime data.
                                    <img src={imageUrl} alt="" className="aspect-[4/3] w-full border-b border-border object-cover" />
                                ) : (
                                    <div className="grid aspect-[4/3] place-items-center border-b border-border bg-muted/50">
                                        <RiShoppingBag3Line className="size-8 text-muted-foreground" />
                                    </div>
                                )}
                                <CardHeader>
                                    <CardTitle className="text-base">{product.name}</CardTitle>
                                </CardHeader>
                                <CardContent className="flex items-center justify-between gap-3 text-sm">
                                    <span className="font-semibold">
                                        {product.currency} {product.price.toFixed(2)}
                                    </span>
                                    {product.category ? (
                                        <span className="text-muted-foreground">{product.category}</span>
                                    ) : null}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>
        </>
    )
}

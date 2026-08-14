"use client"

import { storefrontApi } from "@/features/storefront/api"

export function useStorefront(slug: string) {
    return storefrontApi.usePublishedStore(slug)
}

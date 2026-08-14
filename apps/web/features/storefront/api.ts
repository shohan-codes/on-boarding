import {
    useStorefrontGetPublishedStore,
    type StorefrontResponse,
} from "@workspace/api"

export const storefrontApi = {
    usePublishedStore: useStorefrontGetPublishedStore,
}

export type StorefrontData = StorefrontResponse

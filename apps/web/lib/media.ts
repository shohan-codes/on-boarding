import { resolveUrl } from "@workspace/react/lib/url"

const mediaBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export function resolveMediaUrl(value: string | null | undefined) {
    return resolveUrl(value, mediaBaseUrl)
}

import type { Metadata } from "next"
import { Geist_Mono, Inter, Noto_Sans } from "next/font/google"

import { QueryProvider } from "@workspace/react/components/custom/query-provider"
import { ThemeProvider } from "@workspace/react/components/custom/theme-provider"
import { TooltipProvider } from "@workspace/react/components/shadcn/tooltip"
import "@workspace/react/globals.css"
import { cn } from "@workspace/react/lib/utils"

const notoSansHeading = Noto_Sans({
    subsets: ["latin"],
    variable: "--font-app-heading",
})

const inter = Inter({ subsets: ["latin"], variable: "--font-app-sans" })

const fontMono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-app-mono",
})

export const metadata: Metadata = {
    title: "Commerce Onboarding",
    description: "Create and launch your ecommerce store with guided setup.",
}

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={cn(
                "font-sans antialiased",
                fontMono.variable,
                inter.variable,
                notoSansHeading.variable
            )}
        >
            <body>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                    toggleHotkey="d"
                >
                    <QueryProvider
                        config={{
                            defaultOptions: {
                                queries: {
                                    staleTime: 30_000,
                                    retry: 1,
                                    refetchOnWindowFocus: false,
                                },
                                mutations: { retry: 0 },
                            },
                        }}
                    >
                        <TooltipProvider>{children}</TooltipProvider>
                    </QueryProvider>
                </ThemeProvider>
            </body>
        </html>
    )
}

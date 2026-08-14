import type { ComponentProps } from "react"

import { cn } from "@workspace/react/lib/utils"

export function OnboardingForm({
    className,
    ...props
}: ComponentProps<"form">) {
    return <form className={cn("mt-8", className)} {...props} />
}

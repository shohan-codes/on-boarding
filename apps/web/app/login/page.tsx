"use client"

import { RiArrowRightLine, RiLoader4Line, RiStore2Line } from "@remixicon/react"
import { Button } from "@workspace/react/components/shadcn/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@workspace/react/components/shadcn/card"

import { InputField } from "@workspace/react/components/custom/form-field"
import { ErrorMessage } from "@workspace/react/components/custom/error-message"
import { useAuthForm } from "@/features/auth/hooks/use-auth-form"

export default function LoginPage() {
    return <AuthScreen />
}

function AuthScreen() {
    const state = useAuthForm()
    const registerMode = state.mode === "register"

    return (
        <main className="grid min-h-dvh place-items-center bg-muted/40 p-5">
            <Card className="w-full max-w-md">
                <CardHeader className="gap-3">
                    <div className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground">
                        <RiStore2Line className="size-5" />
                    </div>
                    <div>
                        <CardTitle className="text-xl">
                            {registerMode
                                ? "Create your store account"
                                : "Welcome back"}
                        </CardTitle>
                        <CardDescription className="mt-1.5">
                            {registerMode
                                ? "Register as an owner, then continue into guided store setup."
                                : "Sign in to resume your saved onboarding progress."}
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={state.submit} className="space-y-4">
                        {registerMode ? (
                            <InputField
                                id="name"
                                label="Name"
                                value={state.values.name}
                                onChange={ (event) =>
                                    state.setValue("name", event.target.value)
                                }
                                error={state.fieldErrors.name}
                                autoComplete="name"
                                required
                                minLength={2}
                            />
                        ) : null}
                        <InputField
                            id="email"
                            type="email"
                            label="Email"
                            value={state.values.email}
                            onChange={ (event) =>
                                state.setValue("email", event.target.value)
                            }
                            error={state.fieldErrors.email}
                            autoComplete="email"
                            required
                        />
                        <InputField
                            id="password"
                            type="password"
                            label="Password"
                            value={state.values.password}
                            onChange={ (event) =>
                                state.setValue("password", event.target.value)
                            }
                            error={state.fieldErrors.password}
                            autoComplete={
                                registerMode ? "new-password" : "current-password"
                            }
                            required
                            minLength={8}
                        />
                        {state.formError ? (
                            <ErrorMessage className="mt-4">{state.formError}</ErrorMessage>
                        ) : null}
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            disabled={state.pending}
                        >
                            {state.pending ? (
                                <RiLoader4Line className="animate-spin" />
                            ) : null}
                            {registerMode ? "Create account" : "Sign in"}
                            {!state.pending ? <RiArrowRightLine /> : null}
                        </Button>
                    </form>
                    <div className="mt-5 text-center text-sm text-muted-foreground">
                        {registerMode ? "Already registered?" : "Need an account?"}{" "}
                        <button
                            type="button"
                            className="font-medium text-foreground underline underline-offset-4"
                            onClick={state.toggleMode}
                        >
                            {registerMode ? "Sign in" : "Register"}
                        </button>
                    </div>
                </CardContent>
            </Card>
        </main>
    )
}

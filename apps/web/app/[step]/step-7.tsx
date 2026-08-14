"use client"

import { RiAddLine, RiDeleteBinLine } from "@remixicon/react"
import { Button } from "@workspace/react/components/shadcn/button"
import {
    NativeSelect,
    NativeSelectOption,
} from "@workspace/react/components/shadcn/native-select"

import { FormField, InputField, TextareaField } from "@workspace/react/components/custom/form-field"
import {
    TeamInvitationRoleValue,
    type TeamInvitationRole,
} from "@/features/onboarding/api"
import { OnboardingForm } from "@/features/onboarding/components/onboarding-form"
import { OnboardingStepFrame } from "@/features/onboarding/components/onboarding-step-frame"
import { useTeamStep } from "@/features/onboarding/hooks/use-team-step"

import type { OnboardingStep } from "@/features/onboarding/config/steps"

export function StepSeven({ currentStep }: { currentStep: OnboardingStep }) {
    return <TeamStep currentStep={currentStep} />
}

function TeamStep({ currentStep }: { currentStep: OnboardingStep }) {
    const state = useTeamStep(currentStep)

    return (
        <OnboardingStepFrame
            currentStep={currentStep}
            loading={state.loading}
            loadError={state.loadError}
            onRetry={state.retry}
            form={currentStep.name}
            pending={state.pending}
            onSkip={state.skip}
            skipPending={state.skipPending}
            errors={state.formErrors}
        >
            <OnboardingForm
                id={currentStep.name}
                onSubmit={state.submit}
                className="space-y-4"
            >
                {state.invitations.map((invite, index) => (
                    <InvitationCard
                        key={index}
                        index={index}
                        invite={invite}
                        state={state}
                    />
                ))}
                <Button type="button" variant="outline" onClick={state.addInvitation}>
                    <RiAddLine />
                    Add another teammate
                </Button>
            </OnboardingForm>
        </OnboardingStepFrame>
    )
}

type TeamState = ReturnType<typeof useTeamStep>

function InvitationCard({
    index,
    invite,
    state,
}: {
    index: number
    invite: TeamState["invitations"][number]
    state: TeamState
}) {
    const errors = state.invitationErrors[index]
    const emailError = errors?.email
    const roleError = errors?.roleKey
    const messageError = errors?.message

    return (
        <section className="rounded-2xl border border-border p-4 sm:p-5">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Invitation {index + 1}</h2>
                {state.invitations.length > 1 ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove invitation ${index + 1}`}
                        onClick={ () => state.removeInvitation(index)}
                    >
                        <RiDeleteBinLine />
                    </Button>
                ) : null}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_180px]">
                <InputField
                    label="Email"
                    id={`invite-email-${index}`}
                    type="email"
                    value={invite.email}
                    onChange={ (event) =>
                        state.updateInvitation(index, { email: event.target.value })
                    }
                    error={emailError}
                    placeholder="teammate@example.com"
                />
                <FormField label="Role" error={roleError}>
                    <NativeSelect
                        className="w-full *:data-slot:h-10"
                        value={invite.roleKey}
                        onChange={ (event) =>
                            state.updateInvitation(index, {
                                roleKey: event.target.value as TeamInvitationRole,
                            })
                        }
                    >
                        <NativeSelectOption value={TeamInvitationRoleValue.manager}>Manager</NativeSelectOption>
                        <NativeSelectOption value={TeamInvitationRoleValue.staff}>Staff</NativeSelectOption>
                    </NativeSelect>
                </FormField>
                <TextareaField
                    label="Personal message"
                    id={`invite-message-${index}`}
                    value={invite.message ?? ""}
                    onChange={ (event) =>
                        state.updateInvitation(index, { message: event.target.value })
                    }
                    error={messageError}
                    placeholder="Optional welcome note"
                    maxLength={300}
                    className="sm:col-span-2"
                />
            </div>
        </section>
    )
}

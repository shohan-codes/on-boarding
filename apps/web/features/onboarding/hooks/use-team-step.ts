"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"

import { childErrorMessage } from "@workspace/react/lib/form-errors"
import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import type { SaveTeamRequest } from "@/features/onboarding/api"
import {
    TeamInvitationRoleValue,
    onboardingApi,
    type TeamInvitation,
    type TeamInvitationRole,
} from "@/features/onboarding/api"
import type { OnboardingStep } from "@/features/onboarding/config/steps"
import {
    useOnboardingNavigation,
    useOnboardingRoute,
} from "@/features/onboarding/hooks/use-onboarding-route"

const emptyInvitation = (): TeamInvitation => ({
    email: "",
    roleKey: TeamInvitationRoleValue.staff,
    message: "",
})

function invitationRole(roleKey: string): TeamInvitationRole {
    return roleKey === TeamInvitationRoleValue.manager
        ? TeamInvitationRoleValue.manager
        : TeamInvitationRoleValue.staff
}

export function useTeamStep(currentStep: OnboardingStep) {
    const query = useOnboardingRoute(currentStep)
    const navigation = useOnboardingNavigation(currentStep)
    const initialized = useRef(false)
    const [invitations, setInvitations] = useState<TeamInvitation[]>([
        emptyInvitation(),
    ])

    useEffect(() => {
        if (!query.data || initialized.current) return
        setInvitations(
            query.data.invitations.length > 0
                ? query.data.invitations.map((invite) => ({
                      email: invite.email,
                      roleKey: invitationRole(invite.roleKey),
                      message: invite.message ?? "",
                  }))
                : [emptyInvitation()]
        )
        initialized.current = true
    }, [query.data])

    const save = onboardingApi.useSaveTeam({
        mutation: { onSuccess: navigation.continueWith },
    })
    const saveError = useApiErrorState<SaveTeamRequest>(save.error)
    const invitationNode = saveError.fieldErrors.invitations
    const invitationErrors = Array.isArray(invitationNode)
        ? invitationNode.map((item) =>
              item && typeof item === "object" && !Array.isArray(item)
                  ? item
                  : {}
          )
        : []

    function updateInvitation(index: number, patch: Partial<TeamInvitation>) {
        for (const key of Object.keys(patch) as Array<keyof TeamInvitation>) {
            saveError.clearArrayField("invitations", index, key)
        }
        setInvitations((items) =>
            items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item
            )
        )
    }

    function addInvitation() {
        saveError.clearField("invitations")
        setInvitations((items) => [...items, emptyInvitation()])
    }

    function removeInvitation(index: number) {
        saveError.removeArrayItem("invitations", index)
        setInvitations((items) =>
            items.filter((_, itemIndex) => itemIndex !== index)
        )
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const validInvitations = invitations.filter((invite) =>
            invite.email.trim()
        )
        save.mutate({
            data: {
                complete: true,
                invitations: validInvitations.map((invite) => ({
                    email: invite.email.trim(),
                    roleKey: invite.roleKey,
                    ...(invite.message?.trim()
                        ? { message: invite.message.trim() }
                        : {}),
                })),
            },
        })
    }

    return {
        invitations,
        invitationErrors,
        updateInvitation,
        addInvitation,
        removeInvitation,
        submit,
        skip: () => navigation.skip(),
        skipPending: navigation.skipPending,
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        pending: save.isPending,
        formErrors: [
            saveError.formError,
            childErrorMessage(invitationNode),
            navigation.skipError?.message ?? null,
        ],
    }
}

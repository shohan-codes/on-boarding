"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { useApiErrorState } from "@workspace/react/hooks/use-api-error-state"
import { useAuthSession } from "@/features/auth/hooks/use-auth-session"
import {
    ChecklistKeyValue,
    ChecklistStatusValue,
    dashboardApi,
    type ChecklistKey,
    type ChecklistStatus,
    type UpdateChecklistRequest,
} from "@/features/dashboard/api"

export function useDashboard(storeId: string) {
    const query = dashboardApi.useQuery(storeId)
    const queryClient = useQueryClient()
    const { user, logout } = useAuthSession()
    const [customDomain, setCustomDomainState] = useState("")

    const storeData = (data: NonNullable<typeof query.data>) => {
        queryClient.setQueryData(dashboardApi.queryKey(storeId), data)
    }

    const update = dashboardApi.useUpdateChecklist({
        mutation: { onSuccess: storeData },
    })
    const testOrder = dashboardApi.useCompleteTestOrder({
        mutation: { onSuccess: storeData },
    })
    const publish = dashboardApi.usePublishStore({
        mutation: { onSuccess: storeData },
    })
    const updateError = useApiErrorState<UpdateChecklistRequest>(update.error)

    function setCustomDomain(value: string) {
        updateError.clearField("customDomain")
        setCustomDomainState(value)
    }

    function setChecklistStatus(key: ChecklistKey, status: ChecklistStatus) {
        update.mutate({
            storeId,
            key,
            data: {
                status,
                ...(key === ChecklistKeyValue.CONNECT_CUSTOM_DOMAIN &&
                status === ChecklistStatusValue.COMPLETED
                    ? { customDomain }
                    : {}),
            },
        })
    }

    const data = query.data

    return {
        data,
        user,
        customDomain,
        setCustomDomain,
        logout,
        setChecklistStatus,
        runTestOrder: () => testOrder.mutate({ storeId }),
        publishStore: () => publish.mutate({ storeId }),
        loading: query.isPending,
        loadError: query.isError ? query.error.message : null,
        retry: () => void query.refetch(),
        progress: data
            ? Math.round((data.completedItems / data.totalItems) * 100)
            : 0,
        storefrontPublished: Boolean(
            data?.checklist.some(
                (item) =>
                    item.key === ChecklistKeyValue.PUBLISH_STORE &&
                    item.status === ChecklistStatusValue.COMPLETED
            )
        ),
        updatePendingKey: update.isPending ? update.variables?.key : undefined,
        testOrderPending: testOrder.isPending,
        publishPending: publish.isPending,
        fieldErrors: updateError.fieldErrors,
        errors: [
            updateError.formError,
            testOrder.error?.message ?? null,
            publish.error?.message ?? null,
        ],
    }
}

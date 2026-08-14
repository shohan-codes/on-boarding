import {
    getDashboardGetDashboardQueryKey,
    useDashboardCompleteTestOrder,
    useDashboardGetDashboard,
    useDashboardPublishStore,
    useDashboardUpdateChecklist,
    LaunchChecklistItemResponseKey,
    LaunchChecklistItemResponseStatus,
    type UpdateChecklistRequest,
} from "@workspace/api"

export const dashboardApi = {
    queryKey: getDashboardGetDashboardQueryKey,
    useQuery: useDashboardGetDashboard,
    useUpdateChecklist: useDashboardUpdateChecklist,
    useCompleteTestOrder: useDashboardCompleteTestOrder,
    usePublishStore: useDashboardPublishStore,
}

export type ChecklistKey = LaunchChecklistItemResponseKey
export type ChecklistStatus = LaunchChecklistItemResponseStatus
export const ChecklistKeyValue = LaunchChecklistItemResponseKey
export const ChecklistStatusValue = LaunchChecklistItemResponseStatus

export type { UpdateChecklistRequest }

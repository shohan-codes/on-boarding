import {
    getOnboardingGetOnboardingQueryKey,
    onboardingGetOnboarding,
    useMediaUploadImage,
    useOnboardingComplete,
    useOnboardingGetAvailablePaymentMethods,
    useOnboardingGetOnboarding,
    useOnboardingImportProductsCsv,
    useOnboardingSaveBusiness,
    useOnboardingSaveDelivery,
    useOnboardingSavePayments,
    useOnboardingSavePreferences,
    useOnboardingSaveProducts,
    useOnboardingSaveStore,
    useOnboardingSaveTeam,
    useOnboardingSkipStep,
    PaymentMethodInputType,
    SavePreferencesRequestOfferingType,
    SavePreferencesRequestOperatingMode,
    SaveProductSetupRequestSetupMethod,
    TeamInvitationInputRoleKey,
    OnboardingResponseCurrentStep,
    OnboardingResponseStatus,
    ProductDraftResponseSource,
    StepProgressResponseStatus,
    type AvailablePaymentMethodResponse,
    type MediaUploadImageBody,
    type OnboardingImportProductsCsvBody,
    type OnboardingResponse,
    type SaveBusinessRequest,
    type SaveDeliveryRequest,
    type SavePaymentsRequest,
    type SavePreferencesRequest,
    type SaveProductSetupRequest,
    type SaveStoreRequest,
    type SaveTeamRequest,
    type TeamInvitationInput,
} from "@workspace/api"

export const onboardingApi = {
    get: onboardingGetOnboarding,
    queryKey: getOnboardingGetOnboardingQueryKey,
    useQuery: useOnboardingGetOnboarding,
    useSaveBusiness: useOnboardingSaveBusiness,
    useSavePreferences: useOnboardingSavePreferences,
    useSaveStore: useOnboardingSaveStore,
    useSaveProducts: useOnboardingSaveProducts,
    useImportProductsCsv: useOnboardingImportProductsCsv,
    useAvailablePaymentMethods: useOnboardingGetAvailablePaymentMethods,
    useSavePayments: useOnboardingSavePayments,
    useSaveDelivery: useOnboardingSaveDelivery,
    useSaveTeam: useOnboardingSaveTeam,
    useSkipStep: useOnboardingSkipStep,
    useComplete: useOnboardingComplete,
    useUploadImage: useMediaUploadImage,
}

export type OnboardingData = OnboardingResponse
export type OnboardingApiStep = OnboardingResponseCurrentStep
export type OperatingMode = SavePreferencesRequestOperatingMode
export type OfferingType = SavePreferencesRequestOfferingType
export type ProductSetupMethod = SaveProductSetupRequestSetupMethod
export type PaymentMethod = AvailablePaymentMethodResponse
export type TeamInvitation = TeamInvitationInput
export type TeamInvitationRole = TeamInvitationInputRoleKey
export type OnboardingStepStatus = StepProgressResponseStatus

export const OnboardingStepValue = OnboardingResponseCurrentStep
export const OnboardingStatusValue = OnboardingResponseStatus
export const ProductSourceValue = ProductDraftResponseSource
export const OperatingModeValue = SavePreferencesRequestOperatingMode
export const OfferingTypeValue = SavePreferencesRequestOfferingType
export const ProductSetupMethodValue = SaveProductSetupRequestSetupMethod
export const PaymentMethodTypeValue = PaymentMethodInputType
export const TeamInvitationRoleValue = TeamInvitationInputRoleKey

export type {
    MediaUploadImageBody,
    OnboardingImportProductsCsvBody,
    SaveBusinessRequest,
    SaveDeliveryRequest,
    SavePaymentsRequest,
    SavePreferencesRequest,
    SaveProductSetupRequest,
    SaveStoreRequest,
    SaveTeamRequest,
}

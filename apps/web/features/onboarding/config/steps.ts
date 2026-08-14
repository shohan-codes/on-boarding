import {
    OnboardingStepValue,
    type OnboardingApiStep as ApiOnboardingStep,
} from "@/features/onboarding/api"

type StepIcon =
    | "business"
    | "preferences"
    | "store"
    | "products"
    | "payments"
    | "delivery"
    | "team"
    | "review"

export type OnboardingStep = {
    name: string
    apiStep: ApiOnboardingStep
    order: number
    optional: boolean
    sidebar: {
        title: string
        description: string
        icon: StepIcon
    }
    content: {
        eyebrow: string
        title: string
        description: string
    }
}

export const STEPS = [
    {
        name: "business",
        apiStep: OnboardingStepValue.BUSINESS,
        order: 1,
        optional: false,
        sidebar: {
            title: "Business",
            description: "Your company identity, contact details, country and defaults.",
            icon: "business",
        },
        content: {
            eyebrow: "STEP 1 OF 8",
            title: "Tell us about your business",
            description:
                "Start with the information that establishes the default business context for your store.",
        },
    },
    {
        name: "preferences",
        apiStep: OnboardingStepValue.PREFERENCES,
        order: 2,
        optional: false,
        sidebar: {
            title: "Preferences",
            description: "How you sell, what you offer, and the goal for this store.",
            icon: "preferences",
        },
        content: {
            eyebrow: "STEP 2 OF 8",
            title: "Shape the setup around your business",
            description:
                "These preferences help tailor later setup choices without locking you into them.",
        },
    },
    {
        name: "store",
        apiStep: OnboardingStepValue.STORE,
        order: 3,
        optional: true,
        sidebar: {
            title: "Store",
            description: "Choose a URL, theme and the first version of your storefront identity.",
            icon: "store",
        },
        content: {
            eyebrow: "STEP 3 OF 8 · OPTIONAL",
            title: "Create your storefront identity",
            description:
                "Choose a store URL and simple branding now, or skip this step and return from settings later.",
        },
    },
    {
        name: "products",
        apiStep: OnboardingStepValue.PRODUCTS,
        order: 4,
        optional: true,
        sidebar: {
            title: "Products",
            description: "Add the first product, import a CSV, connect a platform, or defer.",
            icon: "products",
        },
        content: {
            eyebrow: "STEP 4 OF 8 · OPTIONAL",
            title: "Start your catalog",
            description:
                "Add a first product manually, import a CSV, record an existing platform, or continue without products.",
        },
    },
    {
        name: "payments",
        apiStep: OnboardingStepValue.PAYMENTS,
        order: 5,
        optional: true,
        sidebar: {
            title: "Payments",
            description: "Enable a provider, cash on delivery, or another manual method.",
            icon: "payments",
        },
        content: {
            eyebrow: "STEP 5 OF 8 · OPTIONAL",
            title: "Choose how customers can pay",
            description:
                "Configure at least one usable method when you are ready to process paid orders.",
        },
    },
    {
        name: "delivery",
        apiStep: OnboardingStepValue.DELIVERY,
        order: 6,
        optional: true,
        sidebar: {
            title: "Delivery",
            description: "Origin, delivery areas, pricing, pickup and estimated timing.",
            icon: "delivery",
        },
        content: {
            eyebrow: "STEP 6 OF 8 · OPTIONAL",
            title: "Set delivery expectations",
            description:
                "Add the minimum delivery rules needed for physical orders. Digital-only or service businesses can skip.",
        },
    },
    {
        name: "team",
        apiStep: OnboardingStepValue.TEAM,
        order: 7,
        optional: true,
        sidebar: {
            title: "Team",
            description: "Prepare access for teammates with an invitation and role.",
            icon: "team",
        },
        content: {
            eyebrow: "STEP 7 OF 8 · OPTIONAL",
            title: "Invite your team",
            description:
                "Invite teammates now or skip and manage access after the store is created.",
        },
    },
    {
        name: "review",
        apiStep: OnboardingStepValue.REVIEW,
        order: 8,
        optional: false,
        sidebar: {
            title: "Review",
            description: "Check the setup, create the store once, and continue to launch readiness.",
            icon: "review",
        },
        content: {
            eyebrow: "FINAL STEP",
            title: "Review and create your store",
            description:
                "Confirm the saved setup. Finalization is idempotent, so retrying safely returns the same store.",
        },
    },
] as const satisfies readonly OnboardingStep[]

export function onboardingPath(apiStep: ApiOnboardingStep) {
    const step = STEPS.find((candidate) => candidate.apiStep === apiStep)
    if (!step) throw new Error(`Unknown onboarding step: ${apiStep}`)
    return `/${step.name}`
}

export function getStep(stepName: string) {
    return STEPS.find((step) => step.name === stepName)
}

export function getPreviousStep(currentStep: OnboardingStep) {
    return STEPS.find((step) => step.order === currentStep.order - 1)
}

export function getNextStep(currentStep: OnboardingStep) {
    return STEPS.find((step) => step.order === currentStep.order + 1)
}

export function getIsLastStep(currentStep: OnboardingStep) {
    return currentStep.order === STEPS.length
}

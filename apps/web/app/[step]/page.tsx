import { notFound } from "next/navigation"

import { getStep } from "@/features/onboarding/config/steps"
import { StepOne } from "./step-1"
import { StepTwo } from "./step-2"
import { StepThree } from "./step-3"
import { StepFour } from "./step-4"
import { StepFive } from "./step-5"
import { StepSix } from "./step-6"
import { StepSeven } from "./step-7"
import { StepEight } from "./step-8"

type PageProps = {
    params: Promise<{ step: string }>
}

export default async function Page({ params }: PageProps) {
    const { step: stepName } = await params
    const currentStep = getStep(stepName)

    if (!currentStep) notFound()

    const StepComponent = Steps[currentStep.name]
    return <StepComponent currentStep={currentStep} />
}

const Steps = {
    business: StepOne,
    preferences: StepTwo,
    store: StepThree,
    products: StepFour,
    payments: StepFive,
    delivery: StepSix,
    team: StepSeven,
    review: StepEight,
} as const

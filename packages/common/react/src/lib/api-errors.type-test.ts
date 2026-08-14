import type {
    SavePaymentsRequest,
    SaveProductSetupRequest,
    SaveTeamRequest,
} from "@workspace/api"
import { childErrors, type FormErrors } from "./form-errors"

declare const teamErrors: FormErrors<SaveTeamRequest>
declare const paymentErrors: FormErrors<SavePaymentsRequest>
declare const productErrors: FormErrors<SaveProductSetupRequest>

const invitations = teamErrors.invitations
if (Array.isArray(invitations)) {
    const first = invitations[0]
    if (first && typeof first === "object") {
        first.email
        first.roleKey
        // @ts-expect-error invalid nested field names must fail typecheck
        first.emali
    }
}

const paymentMethods = paymentErrors.paymentMethods
if (Array.isArray(paymentMethods)) {
    const first = paymentMethods[0]
    if (first && typeof first === "object") {
        first.accountReference
        // @ts-expect-error invalid nested payment fields must fail typecheck
        first.accountReferance
    }
}

const manualProduct = childErrors(productErrors.manualProduct)
manualProduct.name
manualProduct.price
// @ts-expect-error invalid nested product fields must fail typecheck
manualProduct.naem

import {
    configureAuthToken,
    useAuthLogin,
    useAuthRegister,
    type AuthUserResponse,
    type LoginRequest,
    type RegisterRequest,
} from "@workspace/api"

export const authApi = {
    configureToken: configureAuthToken,
    useLogin: useAuthLogin,
    useRegister: useAuthRegister,
}

export type AuthUser = AuthUserResponse

export type { LoginRequest, RegisterRequest }

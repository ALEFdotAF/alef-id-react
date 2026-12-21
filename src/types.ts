import type {
  AlefIdClient,
  AlefProfile,
  CallbackResult,
  LoginOptions,
  LogoutOptions,
  PublicAlefIdConfig,
  RequestOptions,
} from '@alefdotaf/id-js'
import type { ReactNode } from 'react'

export type AlefClient = Pick<
  AlefIdClient,
  'getTokens' | 'login' | 'handleCallback' | 'getUserInfo' | 'logout'
>

interface ALEFProviderBaseProps {
  children: ReactNode
}

export type ALEFProviderProps = ALEFProviderBaseProps & (
  | {
      config: PublicAlefIdConfig
      client?: never
    }
  | {
      client: AlefClient
      config?: never
    }
)

export interface ALEFContextValue {
  isAuthenticated: boolean
  isLoading: boolean
  profile: AlefProfile | null
  error: Error | null
  login(options?: LoginOptions): Promise<void>
  handleCallback(callbackUrl?: string | URL, options?: RequestOptions): Promise<CallbackResult>
  logout(options?: LogoutOptions): Promise<void>
  refreshProfile(options?: RequestOptions): Promise<AlefProfile>
  clearError(): void
}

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
import type { ALEFLocale, ALEFTextDirection } from './locale.js'

export type AlefClient = Pick<
  AlefIdClient,
  'getTokens' | 'login' | 'handleCallback' | 'getUserInfo' | 'logout'
>

interface ALEFProviderBaseProps {
  children: ReactNode
  /**
   * Explicit UI language. When omitted, the provider follows the host document
   * language if it is one of en, ps, da, ru, or zh-CN, otherwise English.
   */
  locale?: ALEFLocale | string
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
  locale: ALEFLocale
  dir: ALEFTextDirection
  login(options?: LoginOptions): Promise<void>
  handleCallback(callbackUrl?: string | URL, options?: RequestOptions): Promise<CallbackResult>
  logout(options?: LogoutOptions): Promise<void>
  refreshProfile(options?: RequestOptions): Promise<AlefProfile>
  clearError(): void
  setLocale(locale: ALEFLocale | string): void
}

'use client'

export { ALEFProvider } from './ALEFProvider.js'
export { AlefMark, LoginButton, type ALEFButtonSize, type ALEFButtonTheme, type LoginButtonProps } from './LoginButton.js'
export { ProtectedRoute, type ProtectedRouteProps } from './ProtectedRoute.js'
export { useALEF } from './useALEF.js'
export {
  ALEF_LOCALES,
  detectHostLocale,
  directionForLocale,
  resolveAlefLocale,
  type ALEFLocale,
  type ALEFTextDirection,
} from './locale.js'
export { ALEF_MESSAGES, messagesForLocale, type ALEFMessages } from './messages.js'
export type { ALEFContextValue, ALEFProviderProps, AlefClient } from './types.js'
export type {
  AlefIdTokenClaims,
  AlefProfile,
  AlefScope,
  CallbackResult,
  LoginOptions,
  LogoutOptions,
  PublicAlefIdConfig,
  RequestOptions,
} from '@alefdotaf/id-js'

import type {
  AlefProfile,
  CallbackResult,
  LoginOptions,
  LogoutOptions,
  RequestOptions,
  TokenSet,
} from '@alefdotaf/id-js'
import { vi, type Mock } from 'vitest'
import type { AlefClient } from '../src/types.js'

export interface FakeAlefClient extends AlefClient {
  getTokens: Mock<AlefClient['getTokens']>
  login: Mock<AlefClient['login']>
  handleCallback: Mock<AlefClient['handleCallback']>
  getUserInfo: Mock<AlefClient['getUserInfo']>
  logout: Mock<AlefClient['logout']>
}

export const profile: AlefProfile = {
  sub: 'user-123',
  name: 'Alef User',
  email: 'user@example.com',
}

export const tokens: TokenSet = {
  accessToken: 'test-access-token',
  tokenType: 'Bearer',
  expiresIn: 300,
  expiresAt: Date.now() + 300_000,
  scope: ['openid', 'profile'],
}

export const callbackResult: CallbackResult = {
  tokens,
  idTokenClaims: {
    iss: 'https://identity.example.com',
    sub: profile.sub,
    aud: 'react-app',
    exp: Math.floor(Date.now() / 1000) + 300,
    iat: Math.floor(Date.now() / 1000),
    nonce: 'test-nonce',
  },
  returnTo: '/dashboard',
}

export function createFakeClient(): FakeAlefClient {
  return {
    getTokens: vi.fn<AlefClient['getTokens']>().mockResolvedValue(undefined),
    login: vi.fn<AlefClient['login']>().mockResolvedValue(undefined),
    handleCallback: vi.fn<AlefClient['handleCallback']>().mockResolvedValue(callbackResult),
    getUserInfo: vi.fn<AlefClient['getUserInfo']>().mockResolvedValue(profile),
    logout: vi.fn<AlefClient['logout']>().mockResolvedValue(undefined),
  }
}

export function deferred<T>(): {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason: Error) => void
} {
  let resolve!: (value: T) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

export type OperationOptions = LoginOptions | LogoutOptions | RequestOptions

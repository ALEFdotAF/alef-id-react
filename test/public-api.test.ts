import type { PublicAlefIdConfig } from '@alefdotaf/id-js'
import { describe, expect, expectTypeOf, it } from 'vitest'
import * as sdk from '../src/index.js'
import type { ALEFContextValue, ALEFProviderProps, LoginButtonProps } from '../src/index.js'

describe('public API', () => {
  it('exports the provider, hook, and components', () => {
    expect(sdk.ALEFProvider).toBeTypeOf('function')
    expect(sdk.useALEF).toBeTypeOf('function')
    expect(sdk.LoginButton).toBeTypeOf('function')
    expect(sdk.ProtectedRoute).toBeTypeOf('function')
    expect(sdk.resolveAlefLocale).toBeTypeOf('function')
    expect(sdk.ALEF_LOCALES).toEqual(['en', 'ps', 'da', 'ru', 'zh-CN'])
  })

  it('exposes typed auth/profile operations but no token collection', () => {
    expectTypeOf<ALEFContextValue['profile']>().toEqualTypeOf<import('@alefdotaf/id-js').AlefProfile | null>()
    expectTypeOf<ALEFContextValue>().not.toHaveProperty('tokens')
    expectTypeOf<ALEFProviderProps>().toMatchTypeOf<{ children: import('react').ReactNode }>()
    expectTypeOf<LoginButtonProps['theme']>().toEqualTypeOf<'light' | 'dark' | undefined>()
  })

  it('accepts public browser configuration and rejects client secrets', () => {
    const config = {
      issuer: 'https://identity.example.com',
      clientId: 'react-app',
      redirectUri: 'https://app.example.com/callback',
    } satisfies PublicAlefIdConfig
    expectTypeOf(config).toMatchTypeOf<PublicAlefIdConfig>()

    // @ts-expect-error Public React clients must never contain a client secret.
    const invalidConfig: PublicAlefIdConfig = { ...config, clientSecret: 'must-not-compile' }
    expect(invalidConfig.clientId).toBe(config.clientId)
  })
})

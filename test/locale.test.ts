import { describe, expect, it } from 'vitest'
import {
  ALEF_LOCALES,
  detectHostLocale,
  directionForLocale,
  getServerHostLocaleSnapshot,
  resolveAlefLocale,
} from '../src/locale.js'
import { ALEF_MESSAGES } from '../src/messages.js'
import { safePictureUrl, safeSameOriginNavigationTarget } from '../src/safe-url.js'

describe('locale resolution', () => {
  it('accepts the five ALEF frontend languages and falls back to English', () => {
    expect(ALEF_LOCALES).toEqual(['en', 'ps', 'da', 'ru', 'zh-CN'])
    expect(resolveAlefLocale('en')).toBe('en')
    expect(resolveAlefLocale('ps-AF')).toBe('ps')
    expect(resolveAlefLocale('da')).toBe('da')
    expect(resolveAlefLocale('fa-AF')).toBe('da')
    expect(resolveAlefLocale('ru-RU')).toBe('ru')
    expect(resolveAlefLocale('zh-CN')).toBe('zh-CN')
    expect(resolveAlefLocale('zh-Hans')).toBe('zh-CN')
    expect(resolveAlefLocale('zh-TW')).toBe('en')
    expect(resolveAlefLocale('fr')).toBe('en')
    expect(resolveAlefLocale('')).toBe('en')
    expect(resolveAlefLocale(undefined)).toBe('en')
  })

  it('marks Pashto and Dari as RTL', () => {
    expect(directionForLocale('ps')).toBe('rtl')
    expect(directionForLocale('da')).toBe('rtl')
    expect(directionForLocale('en')).toBe('ltr')
    expect(directionForLocale('ru')).toBe('ltr')
    expect(directionForLocale('zh-CN')).toBe('ltr')
  })

  it('reads the host document language', () => {
    const previous = document.documentElement.lang
    document.documentElement.lang = 'ps'
    expect(detectHostLocale()).toBe('ps')
    document.documentElement.lang = 'de'
    expect(detectHostLocale()).toBe('en')
    document.documentElement.lang = previous
  })

  it('uses English for the server host-language snapshot', () => {
    expect(getServerHostLocaleSnapshot()).toBe('en')
  })

  it('includes a complete message catalog for every supported locale', () => {
    for (const locale of ALEF_LOCALES) {
      const messages = ALEF_MESSAGES[locale]
      expect(messages.continueWithAlef.length).toBeGreaterThan(0)
      expect(messages.signOut.length).toBeGreaterThan(0)
      expect(messages.continueAs('Amina')).toContain('Amina')
    }
  })
})

describe('URL hardening', () => {
  it('allows only http(s) or same-origin relative profile pictures', () => {
    expect(safePictureUrl('https://cdn.example.com/avatar.png')).toBe('https://cdn.example.com/avatar.png')
    expect(safePictureUrl('/avatars/user.png')).toBe('/avatars/user.png')
    expect(safePictureUrl('javascript:alert(1)')).toBeNull()
    expect(safePictureUrl('data:image/svg+xml,<svg></svg>')).toBeNull()
    expect(safePictureUrl('//evil.example/avatar.png')).toBeNull()
  })

  it('keeps default protected-route navigation on the current origin', () => {
    expect(safeSameOriginNavigationTarget('/login')).toBe(`${window.location.origin}/login`)
    expect(safeSameOriginNavigationTarget(`${window.location.origin}/dashboard`)).toBe(`${window.location.origin}/dashboard`)
    expect(safeSameOriginNavigationTarget('https://evil.example/phish')).toBeUndefined()
    expect(safeSameOriginNavigationTarget('javascript:alert(1)')).toBeUndefined()
    expect(safeSameOriginNavigationTarget('//evil.example/login')).toBeUndefined()
    const credentialed = new URL('/login', window.location.href)
    credentialed.username = 'user'
    credentialed.password = 'pass'
    expect(safeSameOriginNavigationTarget(credentialed.href)).toBeUndefined()
  })
})

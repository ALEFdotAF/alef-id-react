export const ALEF_LOCALES = ['en', 'ps', 'da', 'ru', 'zh-CN'] as const

export type ALEFLocale = (typeof ALEF_LOCALES)[number]
export type ALEFTextDirection = 'ltr' | 'rtl'

const RTL_LOCALES = new Set<ALEFLocale>(['ps', 'da'])

export function isAlefLocale(value: string): value is ALEFLocale {
  return (ALEF_LOCALES as readonly string[]).includes(value)
}

export function resolveAlefLocale(input?: string | null): ALEFLocale {
  if (input === undefined || input === null) return 'en'
  const normalized = input.trim().replaceAll('_', '-')
  if (normalized === '') return 'en'

  const lower = normalized.toLowerCase()
  if (isAlefLocale(normalized)) return normalized
  if (lower === 'zh-cn' || lower === 'zh-hans' || lower === 'zh' || lower.startsWith('zh-hans-') || lower.startsWith('zh-cn-')) {
    return 'zh-CN'
  }
  if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-mo' || lower === 'zh-hant' || lower.startsWith('zh-hant-')) {
    return 'en'
  }

  const primary = lower.split('-')[0] ?? ''
  if (primary === 'en') return 'en'
  if (primary === 'ps') return 'ps'
  if (primary === 'da' || primary === 'prs' || lower === 'fa-af' || lower.startsWith('fa-af-')) return 'da'
  if (primary === 'ru') return 'ru'
  if (primary === 'zh') return 'zh-CN'
  return 'en'
}

export function directionForLocale(locale: ALEFLocale): ALEFTextDirection {
  return RTL_LOCALES.has(locale) ? 'rtl' : 'ltr'
}

export function detectHostLocale(): ALEFLocale {
  if (typeof document === 'undefined') return 'en'
  return resolveAlefLocale(document.documentElement.lang)
}

export function subscribeHostLocale(onStoreChange: () => void): () => void {
  if (typeof document === 'undefined') return () => undefined
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  return () => {
    observer.disconnect()
  }
}

export function getHostLocaleSnapshot(): ALEFLocale {
  return detectHostLocale()
}

export function getServerHostLocaleSnapshot(): ALEFLocale {
  return 'en'
}

export function safePictureUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed
  }
  try {
    const url = new URL(trimmed)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
    return null
  } catch {
    return null
  }
}

export function safeSameOriginNavigationTarget(destination: string): string | undefined {
  if (typeof window === 'undefined') return undefined
  const trimmed = destination.trim()
  if (trimmed === '') return undefined
  try {
    const url = new URL(trimmed, window.location.href)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined
    if (url.origin !== window.location.origin) return undefined
    if (url.username !== '' || url.password !== '') return undefined
    return url.href
  } catch {
    return undefined
  }
}

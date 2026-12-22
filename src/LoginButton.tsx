'use client'

import type { AlefProfile, LoginOptions } from '@alefdotaf/id-js'
import { useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from 'react'
import { directionForLocale, resolveAlefLocale, type ALEFLocale } from './locale.js'
import { messagesForLocale } from './messages.js'
import { safePictureUrl } from './safe-url.js'
import { useALEF } from './useALEF.js'

export type ALEFButtonTheme = 'light' | 'dark'
export type ALEFButtonSize = 'sm' | 'md' | 'lg'

export interface LoginButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onError'> {
  /** Visible button label. Overrides the localized default when supplied. */
  label?: string
  /** Explicit UI language. Overrides the provider locale when supplied. */
  locale?: ALEFLocale | string
  theme?: ALEFButtonTheme
  size?: ALEFButtonSize
  loading?: boolean
  loginOptions?: LoginOptions
  onError?: (error: Error) => void
  /** Called when the signed-in user chooses "Continue as {name}". */
  onContinue?: (profile: AlefProfile | null) => void
  /** Shows a "Sign out" action in the signed-in profile card. */
  showLogout?: boolean
}

const BRAND_GREEN = '#4CA36C'
const BRAND_GOLD = '#E3AB41'
const INK = '#17142b'
const BORDER = '#cbc6d9'

export function AlefMark({ size = '1.25em' }: { size?: number | string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      height={size}
      viewBox="0 0 512 512"
      width={size}
      style={{ flex: 'none' }}
    >
      <rect width="512" height="512" rx="100" fill={BRAND_GREEN} />
      <rect x="288" y="102" width="36" height="310" rx="18" fill="#FFFFFF" />
      <path
        d="M306 139 H333 C354 139 368 153 368 177"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="36"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="209" cy="361" r="25" fill={BRAND_GOLD} />
    </svg>
  )
}

const baseStyle: CSSProperties = {
  alignItems: 'center',
  border: '1px solid transparent',
  borderRadius: '12px',
  display: 'inline-flex',
  fontFamily: 'inherit',
  fontWeight: 650,
  gap: '10px',
  justifyContent: 'center',
  lineHeight: 1.2,
  transition: 'background-color 120ms ease, border-color 120ms ease, box-shadow 120ms ease, opacity 120ms ease',
  width: 'fit-content',
}

const themeStyles: Record<ALEFButtonTheme, CSSProperties> = {
  light: {
    backgroundColor: '#ffffff',
    borderColor: BORDER,
    color: INK,
  },
  dark: {
    backgroundColor: INK,
    borderColor: INK,
    color: '#ffffff',
  },
}

const sizeStyles: Record<ALEFButtonSize, CSSProperties> = {
  sm: { fontSize: '14px', minHeight: '36px', padding: '8px 14px' },
  md: { fontSize: '16px', minHeight: '44px', padding: '10px 18px' },
  lg: { fontSize: '18px', minHeight: '52px', padding: '13px 22px' },
}

const screenReaderStyle: CSSProperties = {
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
}

function displayName(profile: AlefProfile | null, fallback: string): string {
  if (profile === null) return fallback
  return profile.name?.trim() || profile.preferred_username?.trim() || profile.email?.trim() || profile.sub
}

function secondaryName(profile: AlefProfile | null, name: string): string | null {
  if (profile === null) return null
  const email = profile.email?.trim()
  if (email !== undefined && email !== '' && email !== name) return email
  const username = profile.preferred_username?.trim()
  if (username !== undefined && username !== '' && username !== name) return username
  return null
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]
  if (first === undefined) return 'A'
  if (parts.length === 1) return first.slice(0, 2).toUpperCase()
  const last = parts[parts.length - 1] ?? first
  return `${first.slice(0, 1)}${last.slice(0, 1)}`.toUpperCase()
}

function SignedInCard({
  theme,
  profile,
  logoutPending,
  locale,
  onContinue,
  onLogout,
}: {
  theme: ALEFButtonTheme
  profile: AlefProfile | null
  logoutPending: boolean
  locale: ALEFLocale
  onContinue?: (profile: AlefProfile | null) => void
  onLogout?: () => void
}) {
  const messages = messagesForLocale(locale)
  const dir = directionForLocale(locale)
  const name = displayName(profile, messages.fallbackUser)
  const secondary = secondaryName(profile, name)
  const surface: CSSProperties = theme === 'light'
    ? { backgroundColor: '#ffffff', borderColor: BORDER, color: INK }
    : { backgroundColor: INK, borderColor: '#2a2547', color: '#ffffff' }
  const mutedColor = theme === 'light' ? '#5b5670' : '#c9c4dd'
  const avatarSource = safePictureUrl(profile?.picture)

  return (
    <div
      data-alef-signed-in="true"
      data-theme={theme}
      data-locale={locale}
      dir={dir}
      lang={locale}
      aria-label={messages.profileLabel}
      role="group"
      style={{
        ...surface,
        alignItems: 'center',
        borderRadius: '16px',
        borderStyle: 'solid',
        borderWidth: '1px',
        boxSizing: 'border-box',
        display: 'inline-flex',
        flexWrap: 'wrap',
        fontFamily: 'inherit',
        gap: '12px',
        maxWidth: '100%',
        padding: '12px 14px',
      }}
    >
      <span style={{ alignItems: 'center', display: 'inline-flex', gap: '10px', minWidth: 0 }}>
        <span
          aria-hidden="true"
          style={{
            alignItems: 'center',
            borderRadius: '999px',
            display: 'inline-flex',
            flex: 'none',
            height: '40px',
            justifyContent: 'center',
            overflow: 'hidden',
            width: '40px',
            backgroundColor: theme === 'light' ? '#eaf5ef' : '#244437',
            fontSize: '14px',
            fontWeight: 700,
          }}
        >
          {avatarSource === null
            ? initials(name)
            : <img alt="" src={avatarSource} style={{ height: '100%', objectFit: 'cover', width: '100%' }} />}
        </span>
        <span style={{ display: 'inline-flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
          <span style={{ alignItems: 'center', display: 'inline-flex', gap: '6px', minWidth: 0 }}>
            <strong style={{ fontSize: '15px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</strong>
            <span style={{ alignItems: 'center', display: 'inline-flex', gap: '3px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: BRAND_GREEN }}>
              <AlefMark size="14px" />
              ALEF ID
            </span>
          </span>
          <span style={{ color: mutedColor, fontSize: '12px', lineHeight: 1.3 }}>
            {secondary === null ? messages.signedInWithAlef : `${secondary} · ${messages.signedInWithAlef}`}
          </span>
        </span>
      </span>
      {(onContinue !== undefined || onLogout !== undefined) && (
        <span style={{ alignItems: 'center', display: 'inline-flex', flexWrap: 'wrap', gap: '8px' }}>
          {onContinue !== undefined && (
            <button
              type="button"
              onClick={() => onContinue(profile)}
              style={{
                ...baseStyle,
                ...sizeStyles.sm,
                background: BRAND_GREEN,
                borderColor: BRAND_GREEN,
                color: '#ffffff',
                cursor: 'pointer',
                padding: '8px 14px',
              }}
            >
              {messages.continueAs(name)}
            </button>
          )}
          {onLogout !== undefined && (
            <button
              type="button"
              disabled={logoutPending}
              onClick={onLogout}
              style={{
                ...baseStyle,
                ...sizeStyles.sm,
                backgroundColor: 'transparent',
                borderColor: theme === 'light' ? BORDER : '#3a355c',
                color: mutedColor,
                cursor: logoutPending ? 'not-allowed' : 'pointer',
                opacity: logoutPending ? 0.6 : 1,
              }}
            >
              {messages.signOut}
            </button>
          )}
        </span>
      )}
    </div>
  )
}

export function LoginButton({
  label,
  locale: localeProp,
  theme = 'light',
  size = 'md',
  loading = false,
  disabled = false,
  loginOptions,
  onError,
  onContinue,
  showLogout = false,
  onClick,
  style,
  ...buttonProps
}: LoginButtonProps) {
  const { isAuthenticated, isLoading, profile, login, logout, locale: providerLocale } = useALEF()
  const [submitting, setSubmitting] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const mounted = useRef(true)
  const locale = localeProp === undefined ? providerLocale : resolveAlefLocale(localeProp)
  const messages = messagesForLocale(locale)
  const dir = directionForLocale(locale)
  const buttonLabel = label ?? messages.continueWithAlef

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const pending = loading || isLoading || submitting

  if (isAuthenticated) {
    const handleLogout = async (): Promise<void> => {
      if (logoutPending) return
      setLogoutPending(true)
      try {
        await logout()
      } catch (reason: unknown) {
        onError?.(reason instanceof Error ? reason : new Error(messages.signInFailed))
      } finally {
        if (mounted.current) setLogoutPending(false)
      }
    }
    return (
      <SignedInCard
        theme={theme}
        profile={profile}
        logoutPending={logoutPending}
        locale={locale}
        {...(onContinue === undefined ? {} : { onContinue })}
        {...(showLogout ? { onLogout: () => { void handleLogout() } } : {})}
      />
    )
  }

  const handleClick = async (event: MouseEvent<HTMLButtonElement>): Promise<void> => {
    onClick?.(event)
    if (event.defaultPrevented || disabled || pending) return
    setSubmitting(true)
    try {
      await login(loginOptions)
    } catch (reason: unknown) {
      onError?.(reason instanceof Error ? reason : new Error(messages.signInFailed))
    } finally {
      if (mounted.current) setSubmitting(false)
    }
  }

  const content: ReactNode = (
    <>
      <AlefMark />
      <span>{buttonLabel}</span>
      {pending ? <span aria-hidden="true">…</span> : null}
    </>
  )

  return (
    <>
      <button
        {...buttonProps}
        aria-busy={pending}
        data-size={size}
        data-theme={theme}
        data-locale={locale}
        dir={dir}
        lang={locale}
        disabled={disabled || pending}
        onClick={(event) => {
          void handleClick(event)
        }}
        style={{
          ...baseStyle,
          ...themeStyles[theme],
          ...sizeStyles[size],
          ...style,
          cursor: disabled || pending ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
        }}
        type="button"
      >
        {content}
      </button>
      {pending ? <span role="status" style={screenReaderStyle}>{messages.signInProgress}</span> : null}
    </>
  )
}

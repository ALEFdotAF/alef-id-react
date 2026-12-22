'use client'

import { AlefIdClient } from '@alefdotaf/id-js'
import type {
  AlefProfile,
  CallbackResult,
  LoginOptions,
  LogoutOptions,
  RequestOptions,
} from '@alefdotaf/id-js'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ALEFContext } from './context.js'
import {
  directionForLocale,
  getHostLocaleSnapshot,
  getServerHostLocaleSnapshot,
  resolveAlefLocale,
  subscribeHostLocale,
  type ALEFLocale,
} from './locale.js'
import type { ALEFContextValue, ALEFProviderProps, AlefClient } from './types.js'

function asError(value: unknown): Error {
  return value instanceof Error ? value : new Error('The ALEF ID operation failed.')
}

export function ALEFProvider(props: ALEFProviderProps) {
  const [client] = useState<AlefClient>(() => (
    props.client === undefined ? new AlefIdClient(props.config) : props.client
  ))
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<AlefProfile | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [explicitLocale, setExplicitLocale] = useState<ALEFLocale | undefined>(() => (
    props.locale === undefined ? undefined : resolveAlefLocale(props.locale)
  ))
  const hostLocale = useSyncExternalStore(
    subscribeHostLocale,
    getHostLocaleSnapshot,
    getServerHostLocaleSnapshot,
  )
  const mounted = useRef(true)
  const initialized = useRef(false)
  const operation = useRef(0)
  const locale = explicitLocale ?? hostLocale
  const dir = directionForLocale(locale)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (props.locale === undefined) return
    setExplicitLocale(resolveAlefLocale(props.locale))
  }, [props.locale])

  const isCurrent = useCallback((id: number): boolean => (
    mounted.current && operation.current === id
  ), [])

  const beginOperation = useCallback((): number => {
    const id = ++operation.current
    if (mounted.current) {
      setIsLoading(true)
      setError(null)
    }
    return id
  }, [])

  const endOperation = useCallback((id: number): void => {
    if (isCurrent(id)) setIsLoading(false)
  }, [isCurrent])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    if (operation.current > 0) return
    const id = ++operation.current
    const initialize = async (): Promise<void> => {
      try {
        const storedTokens = await client.getTokens()
        if (!isCurrent(id)) return
        if (storedTokens !== undefined) {
          setIsAuthenticated(true)
          const currentProfile = await client.getUserInfo()
          if (isCurrent(id)) setProfile(currentProfile)
        }
      } catch (reason: unknown) {
        if (isCurrent(id)) setError(asError(reason))
      } finally {
        endOperation(id)
      }
    }
    void initialize()
  }, [client, endOperation, isCurrent])

  const login = useCallback(async (options?: LoginOptions): Promise<void> => {
    const id = beginOperation()
    try {
      await client.login(options)
    } catch (reason: unknown) {
      if (isCurrent(id)) setError(asError(reason))
      throw reason
    } finally {
      endOperation(id)
    }
  }, [beginOperation, client, endOperation, isCurrent])

  const handleCallback = useCallback(async (
    callbackUrl?: string | URL,
    options?: RequestOptions,
  ): Promise<CallbackResult> => {
    const id = beginOperation()
    try {
      const result = await client.handleCallback(callbackUrl, options)
      if (isCurrent(id)) setIsAuthenticated(true)
      try {
        const currentProfile = await client.getUserInfo(options)
        if (isCurrent(id)) setProfile(currentProfile)
      } catch (reason: unknown) {
        if (isCurrent(id)) setError(asError(reason))
        throw reason
      }
      return result
    } catch (reason: unknown) {
      if (isCurrent(id)) setError(asError(reason))
      throw reason
    } finally {
      endOperation(id)
    }
  }, [beginOperation, client, endOperation, isCurrent])

  const refreshProfile = useCallback(async (options?: RequestOptions): Promise<AlefProfile> => {
    const id = beginOperation()
    try {
      const currentProfile = await client.getUserInfo(options)
      if (isCurrent(id)) {
        setIsAuthenticated(true)
        setProfile(currentProfile)
      }
      return currentProfile
    } catch (reason: unknown) {
      if (isCurrent(id)) setError(asError(reason))
      throw reason
    } finally {
      endOperation(id)
    }
  }, [beginOperation, client, endOperation, isCurrent])

  const logout = useCallback(async (options?: LogoutOptions): Promise<void> => {
    const id = beginOperation()
    try {
      await client.logout(options)
    } catch (reason: unknown) {
      if (isCurrent(id)) setError(asError(reason))
      throw reason
    } finally {
      if (isCurrent(id)) {
        setIsAuthenticated(false)
        setProfile(null)
      }
      endOperation(id)
    }
  }, [beginOperation, client, endOperation, isCurrent])

  const clearError = useCallback((): void => {
    setError(null)
  }, [])

  const setLocale = useCallback((nextLocale: ALEFLocale | string): void => {
    setExplicitLocale(resolveAlefLocale(nextLocale))
  }, [])

  const value = useMemo<ALEFContextValue>(() => ({
    isAuthenticated,
    isLoading,
    profile,
    error,
    locale,
    dir,
    login,
    handleCallback,
    logout,
    refreshProfile,
    clearError,
    setLocale,
  }), [
    isAuthenticated,
    isLoading,
    profile,
    error,
    locale,
    dir,
    login,
    handleCallback,
    logout,
    refreshProfile,
    clearError,
    setLocale,
  ])

  return <ALEFContext.Provider value={value}>{props.children}</ALEFContext.Provider>
}

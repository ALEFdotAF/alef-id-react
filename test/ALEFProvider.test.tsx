import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { StrictMode, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ALEFProvider } from '../src/ALEFProvider.js'
import { useALEF } from '../src/useALEF.js'
import { callbackResult, createFakeClient, deferred, profile, tokens } from './fakes.js'

function wrapper(client: ReturnType<typeof createFakeClient>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ALEFProvider client={client}>{children}</ALEFProvider>
  }
}

describe('ALEFProvider and useALEF', () => {
  it('constructs a real core client from public browser configuration', async () => {
    function State() {
      const { isAuthenticated, isLoading } = useALEF()
      return <p>{isLoading ? 'Loading' : isAuthenticated ? 'Signed in' : 'Signed out'}</p>
    }

    render(
      <ALEFProvider config={{
        issuer: 'https://identity.example.com',
        clientId: 'react-app',
        redirectUri: 'https://app.example.com/callback',
      }}>
        <State />
      </ALEFProvider>,
    )
    expect(await screen.findByText('Signed out')).toBeInTheDocument()
  })

  it('starts signed out after checking the memory token store', async () => {
    const client = createFakeClient()
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.profile).toBeNull()
    expect(result.current.error).toBeNull()
    expect(client.getUserInfo).not.toHaveBeenCalled()
  })

  it('restores authentication and loads the profile for in-memory tokens', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.profile).toEqual(profile)
  })

  it('retains an authenticated state when profile initialization fails', async () => {
    const client = createFakeClient()
    const failure = new Error('UserInfo unavailable')
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.profile).toBeNull()
    expect(result.current.error).toBe(failure)
  })

  it('exposes token initialization failures', async () => {
    const client = createFakeClient()
    const failure = new Error('Token store unavailable')
    client.getTokens.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.error).toBe(failure)
  })

  it('logs in with options and exposes pending and failure states', async () => {
    const client = createFakeClient()
    const pendingLogin = deferred<void>()
    client.login.mockReturnValue(pendingLogin.promise)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    let loginPromise!: Promise<void>
    act(() => {
      loginPromise = result.current.login({ returnTo: '/dashboard', prompt: 'login' })
    })
    expect(result.current.isLoading).toBe(true)
    await act(async () => {
      pendingLogin.resolve()
      await loginPromise
    })
    expect(client.login).toHaveBeenCalledWith({ returnTo: '/dashboard', prompt: 'login' })
    expect(result.current.isLoading).toBe(false)

    const failure = new Error('Login failed')
    client.login.mockRejectedValueOnce(failure)
    await act(async () => {
      await expect(result.current.login()).rejects.toBe(failure)
    })
    expect(result.current.error).toBe(failure)
    act(() => result.current.clearError())
    expect(result.current.error).toBeNull()
  })

  it('handles a callback, loads the profile, and returns the core result', async () => {
    const client = createFakeClient()
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    let callback!: typeof callbackResult
    await act(async () => {
      callback = await result.current.handleCallback('https://app.example.com/callback?code=redacted&state=redacted', {
        signal: new AbortController().signal,
      })
    })
    expect(callback).toBe(callbackResult)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.profile).toEqual(profile)
    expect(client.handleCallback).toHaveBeenCalledOnce()
  })

  it('supports the default callback URL and reports callback errors', async () => {
    const client = createFakeClient()
    const failure = new Error('Invalid state')
    client.handleCallback.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    await act(async () => {
      await expect(result.current.handleCallback()).rejects.toBe(failure)
    })
    expect(client.handleCallback).toHaveBeenCalledWith(undefined, undefined)
    expect(result.current.error).toBe(failure)
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.isLoading).toBe(false)
  })

  it('keeps tokens authenticated when UserInfo fails after a callback', async () => {
    const client = createFakeClient()
    const failure = new Error('UserInfo unavailable')
    client.getUserInfo.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    await act(async () => {
      await expect(result.current.handleCallback()).rejects.toBe(failure)
    })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.profile).toBeNull()
    expect(result.current.error).toBe(failure)
  })

  it('refreshes the profile on demand', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValueOnce(profile)
    const updated = { ...profile, name: 'Updated User' }
    client.getUserInfo.mockResolvedValueOnce(updated)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.profile).toEqual(profile))

    await act(async () => {
      await expect(result.current.refreshProfile()).resolves.toEqual(updated)
    })
    expect(result.current.profile).toEqual(updated)
  })

  it('reports profile refresh failures', async () => {
    const client = createFakeClient()
    const failure = new Error('No access token')
    client.getUserInfo.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    await act(async () => {
      await expect(result.current.refreshProfile()).rejects.toBe(failure)
    })
    expect(result.current.error).toBe(failure)
  })

  it('logs out and clears local authentication even when revocation fails', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    const failure = new Error('Revocation failed; local tokens cleared')
    client.logout.mockRejectedValue(failure)
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true))

    await act(async () => {
      await expect(result.current.logout({ revoke: true })).rejects.toBe(failure)
    })
    expect(client.logout).toHaveBeenCalledWith({ revoke: true })
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.profile).toBeNull()
    expect(result.current.error).toBe(failure)
    expect(result.current.isLoading).toBe(false)
  })

  it('finishes session restoration under React Strict Mode', async () => {
    const client = createFakeClient()
    const pending = deferred<typeof tokens | undefined>()
    client.getTokens.mockReturnValue(pending.promise)

    function State() {
      const { isAuthenticated, isLoading } = useALEF()
      return <p>{isLoading ? 'Loading' : isAuthenticated ? 'Signed in' : 'Signed out'}</p>
    }

    render(
      <StrictMode>
        <ALEFProvider client={client}>
          <State />
        </ALEFProvider>
      </StrictMode>,
    )
    pending.resolve(tokens)
    expect(await screen.findByText('Signed in')).toBeInTheDocument()
  })

  it('completes a child-effect callback once under React Strict Mode', async () => {
    const client = createFakeClient()

    function CallbackOnMount() {
      const { handleCallback, isAuthenticated } = useALEF()
      const callback = useRef<Promise<unknown> | null>(null)
      useEffect(() => {
        callback.current ??= handleCallback()
        void callback.current
      }, [handleCallback])
      return <p>{isAuthenticated ? 'Signed in' : 'Signing in'}</p>
    }

    render(
      <StrictMode>
        <ALEFProvider client={client}>
          <CallbackOnMount />
        </ALEFProvider>
      </StrictMode>,
    )
    expect(await screen.findByText('Signed in')).toBeInTheDocument()
    expect(client.handleCallback).toHaveBeenCalledOnce()
  })

  it('normalizes non-Error rejections and completes successful logout', async () => {
    const client = createFakeClient()
    client.login.mockRejectedValue('unknown failure')
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    await act(async () => {
      await expect(result.current.login()).rejects.toBe('unknown failure')
    })
    expect(result.current.error).toEqual(new Error('The ALEF ID operation failed.'))

    await act(async () => {
      await result.current.logout()
    })
    expect(client.logout).toHaveBeenCalledWith(undefined)
    expect(result.current.error).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('does not persist callback tokens in Web Storage', async () => {
    const client = createFakeClient()
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { result } = renderHook(() => useALEF(), { wrapper: wrapper(client) })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    await act(async () => {
      await result.current.handleCallback()
    })
    expect(setItem).not.toHaveBeenCalled()
    setItem.mockRestore()
  })

  it('throws a useful error outside ALEFProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(() => renderHook(() => useALEF())).toThrow('useALEF must be used within an ALEFProvider.')
    } finally {
      consoleError.mockRestore()
    }
  })
})

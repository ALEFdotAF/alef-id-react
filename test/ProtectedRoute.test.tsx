import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ALEFProvider } from '../src/ALEFProvider.js'
import { ProtectedRoute } from '../src/ProtectedRoute.js'
import { createFakeClient, deferred, profile, tokens } from './fakes.js'

describe('ProtectedRoute', () => {
  it('shows a loading fallback while authentication is unresolved', async () => {
    const client = createFakeClient()
    const pending = deferred<undefined>()
    client.getTokens.mockReturnValue(pending.promise)
    render(
      <ALEFProvider client={client}>
        <ProtectedRoute loadingFallback={<p>Checking your session</p>}>
          <p>Private content</p>
        </ProtectedRoute>
      </ALEFProvider>,
    )
    expect(screen.getByText('Checking your session')).toBeInTheDocument()
    expect(screen.queryByText('Private content')).not.toBeInTheDocument()
    pending.resolve(undefined)
    await waitFor(() => expect(screen.queryByText('Checking your session')).not.toBeInTheDocument())
  })

  it('renders children for an authenticated user', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    render(
      <ALEFProvider client={client}>
        <ProtectedRoute>
          <p>Welcome {profile.name}</p>
        </ProtectedRoute>
      </ALEFProvider>,
    )
    expect(await screen.findByText('Welcome Alef User')).toBeInTheDocument()
  })

  it('renders a fallback and delegates an optional redirect', async () => {
    const client = createFakeClient()
    const navigate = vi.fn()
    render(
      <ALEFProvider client={client}>
        <ProtectedRoute redirectTo="/login" navigate={navigate} fallback={<p>Sign in required</p>}>
          <p>Private content</p>
        </ProtectedRoute>
      </ALEFProvider>,
    )
    expect(await screen.findByText('Sign in required')).toBeInTheDocument()
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/login'))
    expect(screen.queryByText('Private content')).not.toBeInTheDocument()
  })

  it('does not follow an unsafe default redirect target', async () => {
    const client = createFakeClient()
    const startingHref = window.location.href
    render(
      <ALEFProvider client={client}>
        <ProtectedRoute redirectTo="https://evil.example/phish" fallback={<p>Sign in required</p>}>
          <p>Private content</p>
        </ProtectedRoute>
      </ALEFProvider>,
    )
    expect(await screen.findByText('Sign in required')).toBeInTheDocument()
    await waitFor(() => expect(client.getTokens).toHaveBeenCalled())
    expect(window.location.href).toBe(startingHref)
  })

  it('renders null by default when signed out without navigating', async () => {
    const client = createFakeClient()
    const { container } = render(
      <ALEFProvider client={client}>
        <ProtectedRoute>
          <p>Private content</p>
        </ProtectedRoute>
      </ALEFProvider>,
    )
    await waitFor(() => expect(client.getTokens).toHaveBeenCalled())
    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })
})

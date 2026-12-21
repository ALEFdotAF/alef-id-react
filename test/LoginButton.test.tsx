import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ALEFProvider } from '../src/ALEFProvider.js'
import { LoginButton } from '../src/LoginButton.js'
import { createFakeClient, profile, tokens } from './fakes.js'

function renderButton(client = createFakeClient(), ui: ReactNode = <LoginButton />) {
  return {
    client,
    ...render(<ALEFProvider client={client}>{ui}</ALEFProvider>),
  }
}

describe('LoginButton', () => {
  it('renders the branded accessible button without axe violations', async () => {
    const { container } = renderButton()
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-theme', 'light')
    expect(button).toHaveAttribute('data-size', 'md')
    expect(await axe.run(container)).toHaveProperty('violations', [])
  })

  it('supports dark theme and all sizes', async () => {
    const client = createFakeClient()
    renderButton(client, <LoginButton theme="dark" size="lg" />)
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    expect(button).toHaveAttribute('data-theme', 'dark')
    expect(button).toHaveAttribute('data-size', 'lg')
    expect(button).toHaveStyle({ backgroundColor: '#17142b', minHeight: '52px' })
  })

  it('starts login with the supplied options', async () => {
    const user = userEvent.setup()
    const { client } = renderButton(createFakeClient(), <LoginButton loginOptions={{ returnTo: '/settings' }} />)
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    expect(client.login).toHaveBeenCalledWith({ returnTo: '/settings' })
  })

  it('is disabled and announces progress while loading', async () => {
    renderButton(createFakeClient(), <LoginButton loading />)
    const button = screen.getByRole('button', { name: /Continue with ALEF/ })
    await waitFor(() => expect(button).toBeDisabled())
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('ALEF sign-in is in progress.')
  })

  it('honors the disabled prop and an event prevented by the caller', async () => {
    const user = userEvent.setup()
    const client = createFakeClient()
    const onClick = vi.fn((event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault())
    renderButton(client, <LoginButton onClick={onClick} />)
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    expect(onClick).toHaveBeenCalledOnce()
    expect(client.login).not.toHaveBeenCalled()

    const disabledClient = createFakeClient()
    renderButton(disabledClient, <LoginButton disabled />)
    expect(screen.getAllByRole('button', { name: 'Continue with ALEF' })[1]).toBeDisabled()
  })

  it('recovers from a rejection when no onError callback is supplied', async () => {
    const user = userEvent.setup()
    const client = createFakeClient()
    client.login.mockRejectedValue('unknown failure')
    renderButton(client)
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    await waitFor(() => expect(button).toBeEnabled())
    expect(client.login).toHaveBeenCalledOnce()
  })

  it('reports login rejection without an unhandled promise', async () => {
    const user = userEvent.setup()
    const client = createFakeClient()
    const failure = new Error('Authorization unavailable')
    const onError = vi.fn()
    client.login.mockRejectedValue(failure)
    renderButton(client, <LoginButton onError={onError} />)
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    await waitFor(() => expect(onError).toHaveBeenCalledWith(failure))
  })

  it('shows the ALEF ID profile and a continue action when already signed in', async () => {
    const user = userEvent.setup()
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue(profile)
    const onContinue = vi.fn()
    const { container } = renderButton(client, <LoginButton onContinue={onContinue} />)
    const card = await screen.findByRole('group', { name: 'ALEF ID profile' })
    expect(card).toHaveTextContent('Alef User')
    expect(card).toHaveTextContent('user@example.com')
    expect(card).toHaveTextContent('Signed in with ALEF ID')
    expect(screen.queryByRole('button', { name: 'Continue with ALEF' })).not.toBeInTheDocument()
    const continueButton = screen.getByRole('button', { name: 'Continue as Alef User' })
    await user.click(continueButton)
    expect(onContinue).toHaveBeenCalledWith(profile)
    expect(await axe.run(container)).toHaveProperty('violations', [])
  })

  it('shows the signed-in profile without a continue action when no handler is supplied', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue(profile)
    renderButton(client)
    const card = await screen.findByRole('group', { name: 'ALEF ID profile' })
    expect(card).toHaveTextContent('Alef User')
    expect(screen.queryByRole('button', { name: /Continue as/ })).not.toBeInTheDocument()
  })

  it('offers sign out in the signed-in card when requested', async () => {
    const user = userEvent.setup()
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue(profile)
    renderButton(client, <LoginButton showLogout />)
    await screen.findByRole('group', { name: 'ALEF ID profile' })
    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    await waitFor(() => expect(client.logout).toHaveBeenCalledOnce())
  })

  it('uses profile initials and username fallbacks for the signed-in card', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue({ sub: 'user-456', preferred_username: 'sara' })
    renderButton(client, <LoginButton />)
    const card = await screen.findByRole('group', { name: 'ALEF ID profile' })
    expect(card).toHaveTextContent('sara')
    expect(card).toHaveTextContent('SA')
  })

  it('supports a localized label while keeping the ALEF mark', async () => {
    const { container } = renderButton(createFakeClient(), <LoginButton label="ادامه با ALEF" />)
    const button = screen.getByRole('button', { name: 'ادامه با ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    expect(button).toHaveTextContent('ادامه با ALEF')
    expect(button.querySelector('svg')).not.toBeNull()
    expect(await axe.run(container)).toHaveProperty('violations', [])
  })

  it('keeps Continue with ALEF as the default label', async () => {
    renderButton(createFakeClient())
    const button = screen.getByRole('button', { name: 'Continue with ALEF' })
    await waitFor(() => expect(button).toBeEnabled())
    expect(button).toHaveTextContent('Continue with ALEF')
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ALEFProvider } from '../src/ALEFProvider.js'
import { LoginButton } from '../src/LoginButton.js'
import { useALEF } from '../src/useALEF.js'
import { createFakeClient, profile, tokens } from './fakes.js'

afterEach(() => {
  document.documentElement.lang = ''
})

describe('LoginButton localization', () => {
  it('follows a supported host document language', async () => {
    document.documentElement.lang = 'ru'
    render(
      <ALEFProvider client={createFakeClient()}>
        <LoginButton />
      </ALEFProvider>,
    )
    const button = await screen.findByRole('button', { name: 'Продолжить с ALEF' })
    expect(button).toHaveAttribute('lang', 'ru')
    expect(button).toHaveAttribute('dir', 'ltr')
    expect(button.querySelector('svg')).not.toBeNull()
  })

  it('falls back to English when the host language is unsupported', async () => {
    document.documentElement.lang = 'fr'
    render(
      <ALEFProvider client={createFakeClient()}>
        <LoginButton />
      </ALEFProvider>,
    )
    expect(await screen.findByRole('button', { name: 'Continue with ALEF' })).toBeInTheDocument()
  })

  it('lets the application choose Dari and renders RTL', async () => {
    render(
      <ALEFProvider client={createFakeClient()} locale="da">
        <LoginButton />
      </ALEFProvider>,
    )
    const button = await screen.findByRole('button', { name: 'ادامه با ALEF' })
    expect(button).toHaveAttribute('dir', 'rtl')
    expect(button).toHaveAttribute('lang', 'da')
  })

  it('lets LoginButton override the provider locale with Pashto', async () => {
    render(
      <ALEFProvider client={createFakeClient()} locale="en">
        <LoginButton locale="ps" />
      </ALEFProvider>,
    )
    const button = await screen.findByRole('button', { name: 'له ALEF سره دوام ورکړئ' })
    expect(button).toHaveAttribute('dir', 'rtl')
  })

  it('lets a user change language through setLocale', async () => {
    const user = userEvent.setup()

    function LanguageSwitch() {
      const { setLocale } = useALEF()
      return (
        <>
          <button type="button" onClick={() => setLocale('zh-CN')}>Use Chinese</button>
          <LoginButton />
        </>
      )
    }

    render(
      <ALEFProvider client={createFakeClient()}>
        <LanguageSwitch />
      </ALEFProvider>,
    )
    await screen.findByRole('button', { name: 'Continue with ALEF' })
    await user.click(screen.getByRole('button', { name: 'Use Chinese' }))
    expect(await screen.findByRole('button', { name: '使用 ALEF 继续' })).toBeInTheDocument()
  })

  it('keeps an explicit label while still applying locale direction', async () => {
    render(
      <ALEFProvider client={createFakeClient()} locale="da">
        <LoginButton label="ادامه با ALEF" />
      </ALEFProvider>,
    )
    const button = await screen.findByRole('button', { name: 'ادامه با ALEF' })
    expect(button).toHaveAttribute('dir', 'rtl')
    expect(button.querySelector('svg')).not.toBeNull()
  })

  it('localizes the signed-in profile card', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue(profile)
    render(
      <ALEFProvider client={client} locale="ru">
        <LoginButton showLogout onContinue={() => undefined} />
      </ALEFProvider>,
    )
    const card = await screen.findByRole('group', { name: 'Профиль ALEF ID' })
    expect(card).toHaveAttribute('dir', 'ltr')
    expect(card).toHaveTextContent('Вы вошли через ALEF ID')
    expect(screen.getByRole('button', { name: 'Продолжить как Alef User' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Выйти' })).toBeInTheDocument()
  })

  it('does not render an unsafe profile picture URL', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue({ ...profile, picture: 'javascript:alert(1)' })
    render(
      <ALEFProvider client={client}>
        <LoginButton />
      </ALEFProvider>,
    )
    const card = await screen.findByRole('group', { name: 'ALEF ID profile' })
    expect(card.querySelector('img')).toBeNull()
    expect(card).toHaveTextContent('AU')
  })

  it('renders a safe https profile picture', async () => {
    const client = createFakeClient()
    client.getTokens.mockResolvedValue(tokens)
    client.getUserInfo.mockResolvedValue({ ...profile, picture: 'https://cdn.example.com/avatar.png' })
    render(
      <ALEFProvider client={client}>
        <LoginButton />
      </ALEFProvider>,
    )
    await screen.findByRole('group', { name: 'ALEF ID profile' })
    await waitFor(() => {
      expect(document.querySelector('img')).toHaveAttribute('src', 'https://cdn.example.com/avatar.png')
    })
  })
})

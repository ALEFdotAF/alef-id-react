# ALEF ID React SDK — `@alefdotaf/react-id` (0.1.1)

**Package:** `@alefdotaf/react-id` · **Version:** `0.1.1` · **Runtime:** React 18 / 19; Node.js 20.19+ for tooling · **License:** MIT

> **Status:** Local source and unit-test deliverable. Live ALEF ID interoperability, OIDC certification, and public package-registry publication are not claimed; see the verification and live-integration sections below.

## Package details

| Field | Value |
| --- | --- |
| Package | `@alefdotaf/react-id` |
| Version | `0.1.1` |
| Runtime | React 18 / 19; Node.js 20.19+ for tooling |
| Product | ALEF ID OAuth 2.0 / OpenID Connect |
| Repository | `https://github.com/ALEFdotAF/alef-id-react` |
| Brand and login elements | [`BRAND.md`](https://github.com/ALEFdotAF/alef-id-react/blob/main/BRAND.md) |
| License | MIT |

## Contents

- [Requirements](#requirements)
- [Install](#install)
- [Quick start](#quick-start)
  - [Authentication and profile state](#authentication-and-profile-state)
  - [Login button](#login-button)
  - [Signed-in profile state](#signed-in-profile-state)
  - [Callback route](#callback-route)
  - [Protected content and redirects](#protected-content-and-redirects)
  - [Explicit logout](#explicit-logout)
- [API](#api)
  - [`ALEFProvider`](#alefprovider)
  - [`useALEF(): ALEFContextValue`](#usealef-alefcontextvalue)
  - [Other exports](#other-exports)
- [Security and storage](#security-and-storage)
- [Upgrade](#upgrade)
- [Development and verification](#development-and-verification)
- [Live integration status](#live-integration-status)

## Requirements

- React 18 or 19.
- A modern browser and bundler with ESM support.
- Node.js 20.19 or later for building this package or running its tests.
- An ALEF ID **public** OAuth client with an exactly registered callback URL.
- Next.js App Router: import the SDK from a Client Component. The published modules include `"use client"`. Pass `locale` during SSR so the first paint matches the host language.

Client secrets are forbidden in this browser SDK. Do not use a confidential client or put `ALEF_CLIENT_SECRET` in React code, HTML, Vite `VITE_*` variables, or other browser-visible configuration.

## Install

```sh
npm install @alefdotaf/react-id @alefdotaf/id-js react
```

`react` is a peer dependency. Install `react-dom` as well if the application does not already include it. CommonJS is not supported in this release.

## Quick start

Define the configuration outside the component, or memoize it. The provider captures its client on mount; to replace configuration intentionally, remount it with a different React `key`.

```tsx
import { ALEFProvider, LoginButton, type PublicAlefIdConfig } from '@alefdotaf/react-id'

const alefConfig = {
  issuer: 'https://id.api.alef.af',
  clientId: 'your-public-client-id',
  redirectUri: 'https://alef.af/oauth/callback',
  scopes: ['openid', 'profile', 'email'],
} satisfies PublicAlefIdConfig

export function App() {
  return (
    <ALEFProvider config={alefConfig} locale="en">
      <LoginButton />
    </ALEFProvider>
  )
}
```

`ALEFProvider` checks the core client's in-memory token store on mount. If tokens exist, it loads UserInfo. A browser reload therefore starts signed out unless the application supplies a separately reviewed token/session architecture; this SDK deliberately does not add persistent token storage.

### Authentication and profile state

```tsx
import { useALEF } from '@alefdotaf/react-id'

export function Account() {
  const {
    isAuthenticated,
    isLoading,
    profile,
    error,
    refreshProfile,
    logout,
    clearError,
  } = useALEF()

  if (isLoading) return <p>Loading your ALEF session…</p>
  if (!isAuthenticated) return <p>You are not signed in.</p>

  return (
    <section>
      <h1>{profile?.name ?? 'ALEF account'}</h1>
      {profile?.email === undefined ? null : <p>{profile.email}</p>}
      {error === null ? null : (
        <div role="alert">
          <p>The account operation failed. Please try again.</p>
          <button type="button" onClick={clearError}>Dismiss</button>
        </div>
      )}
      <button type="button" onClick={() => void refreshProfile()}>Refresh profile</button>
      <button type="button" onClick={() => void logout()}>Sign out</button>
    </section>
  )
}
```

`useALEF()` throws if called outside `ALEFProvider`. `error` preserves the original `Error`, including `AlefIdError` from `@alefdotaf/id-js`; expected core failures have stable error codes. Do not display untrusted provider response text or log callback results, tokens, or authorization codes.

### Login button

```tsx
<LoginButton
  theme="dark"
  size="lg"
  loginOptions={{ returnTo: '/dashboard', prompt: 'login' }}
  onError={() => {
    // The provider also exposes the error. Show a safe application message.
  }}
/>
```

The native `<button type="button">` has the accessible name **Continue with ALEF** in English, keyboard/focus behavior, light and dark themes, `sm`/`md`/`lg` sizes, and a disabled, `aria-busy` loading state with a screen-reader status. Other native button attributes, including `className`, `style`, `aria-describedby`, and `onClick`, are supported. Calling `event.preventDefault()` in `onClick` cancels login. `onError` receives asynchronous login failures; without it, failures remain available through `useALEF().error`.

### Language

The login button and signed-in profile card support the same five languages as the ALEF frontend:

| Code | Language | Direction |
| --- | --- | --- |
| `en` | English | LTR |
| `ps` | Pashto | RTL |
| `da` | Dari | RTL |
| `ru` | Russian | LTR |
| `zh-CN` | Simplified Chinese | LTR |

If `ALEFProvider` has no `locale`, the SDK reads the host document language (`document.documentElement.lang`). Regional tags such as `ps-AF`, `ru-RU`, and `zh-Hans` map onto those five languages. Any other host language falls back to English. Pass `locale` on `ALEFProvider` or `LoginButton`, or call `useALEF().setLocale()`, when the application or the user chooses a language explicitly. An optional `label` still overrides the localized sign-in text. Pashto and Dari set `dir="rtl"` on the SDK UI only; the host page direction is left unchanged.

### Signed-in profile state

`LoginButton` checks the `ALEFProvider` session. While the provider restores tokens the button stays disabled and busy. When a session is active it replaces the sign-in button with a profile card (`role="group"`, accessible name **ALEF ID profile**) that shows:

- the new ALEF logo mark and an **ALEF ID** badge;
- the profile avatar (`picture`) or initials;
- the display name resolved as `name` → `preferred_username` → `email` → `sub`;
- the email/username line and **Signed in with ALEF ID**;
- a **Continue as {name}** button when `onContinue` is supplied, and an optional **Sign out** button when `showLogout` is set.

```tsx
<LoginButton
  theme="light"
  onContinue={(profile) => navigate(profile ? '/dashboard' : '/login')}
  showLogout
  onError={(error) => console.error(error.message)}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | localized default | Visible button label. Overrides the language catalog when set. |
| `locale` | `en \| ps \| da \| ru \| zh-CN` | provider / host language | Explicit language for this button. |
| `theme` | `'light' \| 'dark'` | `'light'` | Surface palette from the ALEF brand tokens. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Button sizing and minimum target. |
| `loginOptions` | `LoginOptions` | none | Options forwarded to `login()`. |
| `onContinue` | `(profile: AlefProfile \| null) => void` | none | Adds the **Continue as {name}** action in the signed-in card. |
| `showLogout` | `boolean` | `false` | Adds a **Sign out** action that calls `logout()`. |
| `onError` | `(error: Error) => void` | none | Receives login/logout failures. |

`AlefMark` is also exported so applications can render the same logo independently.

### Callback route

Register the exact callback with ALEF ID and render the provider above the route. Deduplicate the callback promise so development Strict Mode and effect re-runs cannot attempt callback replay.

```tsx
import { useEffect, useRef } from 'react'
import { useALEF, type CallbackResult } from '@alefdotaf/react-id'

const allowedDestinations = new Set(['/dashboard', '/settings'])

export function CallbackPage() {
  const { handleCallback, isLoading, error } = useALEF()
  const callback = useRef<Promise<CallbackResult> | null>(null)

  useEffect(() => {
    callback.current ??= handleCallback()
    void callback.current.then(
      (result) => {
        window.history.replaceState(null, '', window.location.pathname)
        if (result.returnTo !== undefined && allowedDestinations.has(result.returnTo)) {
          window.location.assign(result.returnTo)
        }
      },
      () => {
        // The provider exposes the failure through its error state.
        window.history.replaceState(null, '', window.location.pathname)
      },
    )
  }, [handleCallback])

  if (isLoading) return <p>Completing ALEF sign-in…</p>
  if (error !== null) return <p role="alert">ALEF sign-in failed. Return to login and try again.</p>
  return <p>Signed in with ALEF.</p>
}
```

The core client validates the exact redirect, single-use state, PKCE verifier, authorization response, and signed ID token. `handleCallback()` returns the core `CallbackResult`; use only `returnTo` and verified claims needed by the UI, never persist or log `result.tokens`. Allowlist application return paths before navigation. Remove the authorization response from the visible URL as shown above.

### Protected content and redirects

`ProtectedRoute` has no router dependency. With no redirect it hides private children and renders `fallback` (default `null`). While session state is unresolved it renders `loadingFallback` (default `null`).

```tsx
import { ProtectedRoute } from '@alefdotaf/react-id'
import { useNavigate } from 'react-router'

export function PrivateArea() {
  const navigate = useNavigate()
  return (
    <ProtectedRoute
      redirectTo="/login"
      navigate={(destination) => navigate(destination)}
      loadingFallback={<p>Checking your session…</p>}
      fallback={<p>Sign in required.</p>}
    >
      <Account />
    </ProtectedRoute>
  )
}
```

Omit `redirectTo` for conditional content without navigation. If `navigate` is omitted with `redirectTo`, the component uses `window.location.assign` only for same-origin `http(s)` destinations. Cross-origin URLs, protocol-relative URLs, and `javascript:` targets are ignored. Route protection is only a user-interface convenience, not server authorization; APIs must independently authorize every request.

### Explicit logout

```ts
await logout()                    // Revoke a token when possible and clear local tokens.
await logout({ revoke: false })   // Local-only logout.
```

Even when remote revocation fails, the core client clears its local token store and the provider clears authentication/profile state while exposing the error. Logout does not redirect to an interactive central end-session endpoint and does **not** clear the central ALEF SSO cookie. See the `@alefdotaf/id-js` documentation for that security boundary.

## API

### `ALEFProvider`

Supply exactly one of:

- `config: PublicAlefIdConfig` — constructs a real `AlefIdClient`; secrets and confidential-client configuration are rejected by TypeScript and the core constructor.
- `client: AlefClient` — an existing compatible client, useful for custom application lifecycle or tests.

`children: ReactNode` is required. Optional `locale` selects the UI language. Configuration/client changes are not implicitly applied; remount with a new `key` for a different identity client.

### `useALEF(): ALEFContextValue`

| Member | Type | Behavior |
| --- | --- | --- |
| `isAuthenticated` | `boolean` | Whether the core client has an accepted token set; does not require UserInfo success. |
| `isLoading` | `boolean` | Initialization or a login, callback, profile, or logout operation is pending. |
| `profile` | `AlefProfile \| null` | Latest validated UserInfo response. |
| `error` | `Error \| null` | Latest operation failure. |
| `login(options?)` | `Promise<void>` | Starts Authorization Code + PKCE navigation. |
| `handleCallback(callbackUrl?, options?)` | `Promise<CallbackResult>` | Validates/exchanges the callback and loads UserInfo. Defaults to the current browser URL. |
| `refreshProfile(options?)` | `Promise<AlefProfile>` | Explicitly reloads UserInfo. |
| `logout(options?)` | `Promise<void>` | Revokes by default and always clears local React/core session state. |
| `clearError()` | `void` | Clears the exposed error without changing authentication. |
| `locale` | `ALEFLocale` | Resolved UI language. |
| `dir` | `'ltr' \| 'rtl'` | Text direction for the resolved language. |
| `setLocale(locale)` | `void` | Explicitly selects a UI language. Unsupported values fall back to English. |

All methods reject on failure except `clearError`. `LoginButton` catches its own login rejection to avoid an unhandled event promise. The context never exposes a token collection. `AbortSignal` options are forwarded to the core client.

### Other exports

- `LoginButton`, `LoginButtonProps`, `ALEFButtonTheme`, `ALEFButtonSize`.
- `ProtectedRoute`, `ProtectedRouteProps`.
- `ALEFProviderProps`, `ALEFContextValue`, `AlefClient`.
- `ALEF_LOCALES`, `ALEFLocale`, `resolveAlefLocale`, `detectHostLocale`, `directionForLocale`.
- `ALEF_MESSAGES`, `messagesForLocale`, `ALEFMessages`.
- Re-exported core types: `AlefProfile`, `AlefIdTokenClaims`, `AlefScope`, `PublicAlefIdConfig`, `LoginOptions`, `RequestOptions`, `CallbackResult`, and `LogoutOptions`.

## Security and storage

- Tokens use `@alefdotaf/id-js`'s `MemoryTokenStore` by default. This SDK does not write tokens or profile data to `localStorage`, `sessionStorage`, IndexedDB, cookies, or its React context.
- OAuth authorization transactions use the core SDK's single-use `sessionStorage` adapter during full-page redirects. These records do not contain tokens, but do contain the PKCE verifier, state, nonce, redirect, and optional return path.
- No refresh timer or silent background refresh is introduced. Token refresh remains an explicit core-client operation with its own reviewed lifecycle.
- Do not pass a persistent token store without a separate threat model. Prefer a reviewed backend session architecture when login must survive reloads.
- UI guards do not replace API authorization.
- Profile pictures are rendered only when the UserInfo `picture` value is an `http(s)` URL or a same-origin relative path. Profile names and emails are rendered as text, not HTML.
- Default protected-route redirects stay on the current origin.

## Upgrade

`0.1.0` is the initial release; there is no earlier React SDK migration. Install or upgrade both packages together within the compatible `0.1.x` line:

```sh
npm install @alefdotaf/react-id@^0.1.1 @alefdotaf/id-js@^0.1.1
```

Before 1.0, a minor release may contain breaking changes. Review `CHANGELOG.md` before upgrading, run strict TypeScript checks, and exercise login, callback replay handling, logout, and protected-route behavior. Pin exact versions in applications that require reproducible deployments. If changing issuer, client ID, callback, storage, or client instance semantics, remount `ALEFProvider` and retest the full flow.

## Development and verification

This package uses package-local dependencies and does not require root workspace changes. From this directory, install the local core for tests without changing the published dependency range:

```sh
npm install --workspaces=false --package-lock=false --no-save --ignore-scripts --legacy-peer-deps ../id-js
npm run typecheck --workspaces=false
npm test --workspaces=false
npm run test:coverage --workspaces=false
npm run build --workspaces=false
npm pack --workspaces=false
```

`--legacy-peer-deps` avoids an npm 10.9.2 Arborist peer-resolution crash in this isolated setup; `@testing-library/dom` is explicitly installed for the test renderer. The published runtime dependency remains `@alefdotaf/id-js: ^0.1.0`.

For a clean consumer check, pack `@alefdotaf/id-js` and this package, copy `fixtures/js-consumer` or `fixtures/ts-consumer` outside the repository, then install both tarballs in the copied fixture:

```sh
npm install /absolute/path/alef-id-js-0.1.0.tgz /absolute/path/alef-react-id-0.1.0.tgz
npm run build
node dist/index.js
```

For the JavaScript fixture, run `node index.mjs` instead of the final two commands. The fixtures render the real provider and button without network calls; they verify packaging and public imports, not live identity interoperability.

## Live integration status

**Live integration: NOT RUN.** No live success or OIDC certification is claimed. Vitest/RTL tests and clean consumer fixtures do not substitute for a real login/callback/logout run.

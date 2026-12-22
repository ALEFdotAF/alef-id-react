# Changelog

All notable changes to `@alefdotaf/react-id` are documented here. This project follows Semantic Versioning.

## 0.1.1 - 2026-12-22

### Changed

- Redesigned `LoginButton` with the new ALEF logo mark and brand palette.
- `LoginButton` now checks the `ALEFProvider` session and shows the signed-in ALEF ID profile card (avatar/initials, display name, email, **Continue as {name}**, optional **Sign out**).
- Default `ProtectedRoute` browser navigation now stays on the current origin and rejects `javascript:` or cross-origin targets.
- Signed-in profile pictures are rendered only for `http(s)` or same-origin relative URLs.

### Added

- `onContinue` and `showLogout` props on `LoginButton`.
- Optional `label` prop on `LoginButton` that overrides the localized default while keeping the ALEF mark.
- UI language support for English (`en`), Pashto (`ps`), Dari (`da`), Russian (`ru`), and Simplified Chinese (`zh-CN`), including host-language detection, explicit `locale` / `setLocale`, and RTL for Pashto and Dari.
- `"use client"` directives so the provider, hooks, and components work in Next.js App Router client boundaries.
- Exported `AlefMark` logo component.

## 0.1.0 - 2026-11-29

### Added

- Independently installable ESM React 18/19 package with complete strict TypeScript declarations.
- `ALEFProvider` and `useALEF` for authentication state, validated UserInfo profiles, loading/error state, login, callback handling, explicit profile refresh, and logout.
- `LoginButton` with the accessible Continue with ALEF brand, light/dark themes, three sizes, native disabled behavior, and announced busy state.
- Router-independent `ProtectedRoute` with loading/unauthenticated fallbacks and optional delegated redirects.
- Public-browser-only configuration with no client secrets or token persistence in React state or Web Storage.
- Vitest and React Testing Library behavior/accessibility tests, consumer fixtures, installation and upgrade documentation.

### Verification boundary

- Live integration was not run. No live interoperability or OIDC certification claim is made.

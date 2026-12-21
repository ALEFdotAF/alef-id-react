# Changelog

All notable changes to `@alefdotaf/react-id` are documented here. This project follows Semantic Versioning.

## Unreleased

### Changed

- Redesigned `LoginButton` with the new ALEF logo mark and brand palette.
- `LoginButton` now checks the `ALEFProvider` session and shows the signed-in ALEF ID profile card (avatar/initials, display name, email, **Continue as {name}**, optional **Sign out**).

### Added

- `onContinue` and `showLogout` props on `LoginButton`.
- Optional `label` prop on `LoginButton` for localized text (default `Continue with ALEF`).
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

import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ALEFProvider, LoginButton, ProtectedRoute, useALEF } from '@alefdotaf/react-id'

if ([ALEFProvider, LoginButton, ProtectedRoute, useALEF].some((value) => typeof value !== 'function')) {
  throw new Error('The packed SDK did not expose its complete public API.')
}

const config = {
  issuer: 'https://id.api.alef.af',
  clientId: 'consumer-fixture',
  redirectUri: 'https://alef.af/oauth/callback',
}

const app = React.createElement(
  ALEFProvider,
  { config },
  React.createElement(LoginButton, { theme: 'dark', size: 'sm' }),
)
const html = renderToStaticMarkup(app)
if (!html.includes('Continue with ALEF') || !html.includes('aria-busy="true"')) {
  throw new Error('The packed SDK did not render its initial loading state.')
}

console.log('JavaScript consumer: packed imports and server render passed; no network request made.')

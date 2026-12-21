import { renderToStaticMarkup } from 'react-dom/server'
import {
  ALEFProvider,
  LoginButton,
  type ALEFContextValue,
  type PublicAlefIdConfig,
} from '@alefdotaf/react-id'

const config = {
  issuer: 'https://id.api.alef.af',
  clientId: 'consumer-fixture',
  redirectUri: 'https://alef.af/oauth/callback',
} satisfies PublicAlefIdConfig

const app = (
  <ALEFProvider config={config}>
    <LoginButton theme="dark" size="sm" />
  </ALEFProvider>
)
const html = renderToStaticMarkup(app)
if (!html.includes('Continue with ALEF') || !html.includes('aria-busy="true"')) {
  throw new Error('The packed SDK did not render its initial loading state.')
}

const acceptsContext = (value: ALEFContextValue): AlefProfileName => value.profile?.name
export type AlefProfileName = string | undefined
void acceptsContext

console.log('TypeScript consumer: packed declarations, imports, and server render passed; no network request made.')

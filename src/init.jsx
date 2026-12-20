import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import './utils/i18n.js'
import './index.css'

import { QueryClient } from '@tanstack/react-query'

import App from './App.jsx'
import { StoreProvider } from './store/StoreContext.jsx'
import createAuthStore from './store/authStore.js'
import createUiStore from './store/uiStore.js'

const init = async (socket) => {
  const stores = {
    authStore: createAuthStore(),
    uiStore: createUiStore(),
  }

  const queryClient = new QueryClient()

  return (
    <StoreProvider stores={stores}>
      <App socket={socket} queryClient={queryClient} />
    </StoreProvider>
  )
}

export default init

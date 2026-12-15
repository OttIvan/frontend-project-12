import { useContext } from 'react'
import { useStore } from 'zustand'

import StoreContext from './storeContext.js'

export const useAuthStore = (selector) => {
  const stores = useContext(StoreContext)

  if (!stores) {
    throw new Error('StoreProvider is missing')
  }

  return useStore(stores.authStore, selector)
}

export const useUiStore = (selector) => {
  const stores = useContext(StoreContext)

  if (!stores) {
    throw new Error('StoreProvider is missing')
  }

  return useStore(stores.uiStore, selector)
}

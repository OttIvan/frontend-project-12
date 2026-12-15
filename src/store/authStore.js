import { create } from 'zustand'

const createAuthStore = () => create((set) => ({
  token: null,
  username: null,

  logIn: (token, username) => {
    set({ token, username })
  },

  logOut: () => {
    set({ token: null, username: null })
  },
}))

export default createAuthStore

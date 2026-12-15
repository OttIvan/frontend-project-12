import { create } from 'zustand'

const createUiStore = () => create((set) => ({
  currentChannelId: null,
  modal: null,

  setCurrentChannelId: (id) => {
    set({ currentChannelId: id })
  },

  openModal: (type) => {
    set({ modal: type })
  },

  closeModal: () => {
    set({ modal: null })
  },
}))

export default createUiStore

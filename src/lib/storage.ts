import { StateStorage } from 'zustand/middleware'

export const ipcStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (!window.electronAPI) return localStorage.getItem(name)
    return await window.electronAPI.getStore(name)
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (!window.electronAPI) return localStorage.setItem(name, value)
    await window.electronAPI.setStore(name, value)
  },
  removeItem: async (name: string): Promise<void> => {
    if (!window.electronAPI) return localStorage.removeItem(name)
    await window.electronAPI.deleteStore(name)
  },
}

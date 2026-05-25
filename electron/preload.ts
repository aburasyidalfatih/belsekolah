import { ipcRenderer, contextBridge, type IpcRendererEvent } from 'electron'

// --------- Expose specific secure API to the Renderer process ---------
contextBridge.exposeInMainWorld('electronAPI', {
  getStore: (key: string) => ipcRenderer.invoke('store-get', key),
  setStore: (key: string, val: unknown) => ipcRenderer.invoke('store-set', key, val),
  deleteStore: (key: string) => ipcRenderer.invoke('store-delete', key),
  readAudioFile: (filePath: string) => ipcRenderer.invoke('read-audio-file', filePath),
  openTvWindow: () => ipcRenderer.invoke('open-tv-window'),
  
  onStoreChanged: (callback: (key: string) => void) => {
    const listener = (_event: IpcRendererEvent, key: string) => callback(key)
    ipcRenderer.on('store-changed', listener)
    return () => {
      ipcRenderer.off('store-changed', listener)
    }
  },
  onPlayBell: (callback: (soundSrc: string) => void) => {
    const listener = (_event: IpcRendererEvent, soundSrc: string) => callback(soundSrc)
    ipcRenderer.on('play-bell', listener)
    return () => {
      ipcRenderer.off('play-bell', listener)
    }
  },
  onMainProcessMessage: (callback: (message: string) => void) => {
    const listener = (_event: IpcRendererEvent, message: string) => callback(message)
    ipcRenderer.on('main-process-message', listener)
    return () => {
      ipcRenderer.off('main-process-message', listener)
    }
  }
})

/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  electronAPI: {
    getStore: (key: string) => Promise<any>
    setStore: (key: string, val: any) => Promise<void>
    deleteStore: (key: string) => Promise<void>
    readAudioFile: (filePath: string) => Promise<string | null>
    openTvWindow: () => Promise<void>
    onStoreChanged: (callback: (key: string) => void) => () => void
    onPlayBell: (callback: (soundSrc: string) => void) => () => void
    onMainProcessMessage: (callback: (message: string) => void) => () => void
  }
}

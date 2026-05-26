import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { ipcStorage } from '../lib/storage'
import { AppSettings } from '../types'

const DEFAULT_SETTINGS: AppSettings = {
    runAtStartup: true,
    minimizeToTray: true,
    theme: 'emerald',
    schoolName: 'SchoolPro TV',
    schoolAddress: 'Jl. Pendidikan No. 1, Kota Pelajar',
    runningText: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat Datang di SchoolPro TV.",
    activeDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    piketTeachers: 'Pak Budi & Usth. Siti',
    bankAccount: '7123-4567-8901',
    bankName: 'BSI a.n SchoolPro Academy'
}

interface SettingsState {
    settings: AppSettings
    updateSettings: (partial: Partial<AppSettings>) => void
    toggleDay: (day: string) => void
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            settings: DEFAULT_SETTINGS,
            updateSettings: (partial) =>
                set((state) => ({ settings: { ...state.settings, ...partial } })),
            toggleDay: (day) =>
                set((state) => {
                    const current = state.settings.activeDays
                    const newDays = current.includes(day)
                        ? current.filter(d => d !== day)
                        : [...current, day]
                    return { settings: { ...state.settings, activeDays: newDays } }
                }),
        }),
        {
            name: 'settings-storage',
            storage: createJSONStorage(() => ipcStorage),
        }
    )
)

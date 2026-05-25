import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { ipcStorage } from '../lib/storage'
import { BellSchedule, BellItem } from '../types'

// Mock initial data
const INITIAL_SCHEDULES: BellSchedule[] = [
    {
        id: '1',
        name: 'Jadwal Reguler (Senin-Kamis)',
        type: 'regular',
        isDefault: true,
        items: [
            { id: '1', time: '07:00', name: 'Masuk / Apel Pagi', audioFile: 'bell-long.mp3' },
            { id: '2', time: '07:30', name: 'Jam Pelajaran 1' },
            { id: '3', time: '08:15', name: 'Jam Pelajaran 2' },
            { id: '4', time: '09:00', name: 'Jam Pelajaran 3' },
            { id: '5', time: '09:45', name: 'Istirahat Pertama' },
            { id: '6', time: '10:15', name: 'Jam Pelajaran 4' },
            { id: '7', time: '11:00', name: 'Jam Pelajaran 5' },
            { id: '8', time: '12:00', name: 'Istirahat Siang / Dzuhur' },
            { id: '9', time: '13:00', name: 'Jam Pelajaran 6' },
            { id: '10', time: '13:45', name: 'Jam Pelajaran 7' },
            { id: '11', time: '14:30', name: 'Jam Pelajaran 8' },
            { id: '12', time: '15:15', name: 'Pulang' },
        ]
    },
    {
        id: '2',
        name: 'Jadwal Jumat',
        type: 'regular',
        items: [
            { id: '1', time: '07:00', name: 'Masuk / Yasinan' },
            { id: '2', time: '07:45', name: 'Jam Pelajaran 1' },
        ]
    }
]

interface ScheduleState {
    schedules: BellSchedule[]
    activeScheduleId: string
    setActiveScheduleId: (id: string) => void
    addSchedule: (name: string) => void
    deleteSchedule: (id: string) => void
    updateScheduleItems: (scheduleId: string, items: BellItem[]) => void
}

export const useScheduleStore = create<ScheduleState>()(
    persist(
        (set) => ({
            schedules: INITIAL_SCHEDULES,
            activeScheduleId: '1',
            setActiveScheduleId: (id) => set({ activeScheduleId: id }),
            addSchedule: (name) => set((state) => ({
                schedules: [...state.schedules, {
                    id: Math.random().toString(36).substr(2, 9),
                    name,
                    type: 'regular',
                    items: []
                }]
            })),
            deleteSchedule: (id) => set((state) => ({
                schedules: state.schedules.filter(s => s.id !== id)
            })),
            updateScheduleItems: (scheduleId, items) => set((state) => ({
                schedules: state.schedules.map(s =>
                    s.id === scheduleId ? { ...s, items } : s
                )
            }))
        }),
        {
            name: 'schedule-storage-v3',
            storage: createJSONStorage(() => ipcStorage),
        }
    )
)

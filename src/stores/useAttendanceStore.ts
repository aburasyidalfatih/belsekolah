import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { ipcStorage } from '../lib/storage'
import { Employee, AttendanceLog } from '../types'

const todayStr = new Date().toISOString().split('T')[0]

const MOCK_EMPLOYEES: Employee[] = [
    { id: '1', name: 'Ust. Abdullah', role: 'ustadz', nip: '12345' },
    { id: '2', name: 'Ust. Rahman', role: 'ustadz', nip: '12346' },
    { id: '3', name: 'Ust. Ahmad', role: 'ustadz', nip: '12347' },
    { id: '4', name: 'Usth. Siti', role: 'ustadzah', nip: '12348' },
    { id: '5', name: 'Pak Budi', role: 'security', nip: '99999' },
]

const MOCK_ATTENDANCE: AttendanceLog[] = [
    { id: '101', employeeId: '1', date: todayStr, checkIn: '06:30', status: 'present' },
    { id: '102', employeeId: '2', date: todayStr, checkIn: '06:45', status: 'present' },
    { id: '103', employeeId: '3', date: todayStr, checkIn: '06:50', status: 'present' },
    { id: '104', employeeId: '4', date: todayStr, checkIn: '06:55', status: 'present' },
]

interface AttendanceState {
    employees: Employee[]
    attendance: AttendanceLog[]
    checkIn: (employeeId: string) => void
    checkOut: (employeeId: string) => void
    getTodayStats: () => { present: number, total: number, absent: number }
}

export const useAttendanceStore = create<AttendanceState>()(
    persist(
        (set, get) => ({
            employees: MOCK_EMPLOYEES,
            attendance: MOCK_ATTENDANCE,
            checkIn: (employeeId) => {
                const today = new Date().toISOString().split('T')[0]
                const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                const state = get()

                // Check if already checked in
                const attendance = state.attendance || []
                const existing = attendance.find(a => a.employeeId === employeeId && a.date === today)
                if (existing) return

                const newLog: AttendanceLog = {
                    id: Math.random().toString(36).substr(2, 9),
                    employeeId,
                    date: today,
                    checkIn: now,
                    status: 'present'
                }
                set({ attendance: [...(state.attendance || []), newLog] })
            },
            checkOut: (employeeId) => {
                const today = new Date().toISOString().split('T')[0]
                const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                const state = get()

                set({
                    attendance: (state.attendance || []).map(a =>
                        a.employeeId === employeeId && a.date === today
                            ? { ...a, checkOut: now }
                            : a
                    )
                })
            },
            getTodayStats: () => {
                const state = get()
                const today = new Date().toISOString().split('T')[0]
                const attendance = state.attendance || []
                const employees = state.employees || []
                const present = attendance.filter(a => a.date === today && a.status === 'present').length
                return {
                    present,
                    total: employees.length,
                    absent: employees.length - present
                }
            }
        }),
        {
            name: 'attendance-storage-v2',
            storage: createJSONStorage(() => ipcStorage),
        }
    )
)

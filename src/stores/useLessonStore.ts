import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { ipcStorage } from '../lib/storage'
import { LessonSchedule, Teacher } from '../types'

const MOCK_TEACHERS: Teacher[] = [
    { id: '1', name: 'Ust. Abdullah', subject: 'Fiqih' },
    { id: '2', name: 'Ust. Rahman', subject: 'Bahasa Arab' },
    { id: '3', name: 'Ust. Ahmad', subject: 'Tauhid' },
    { id: '4', name: 'Usth. Siti', subject: 'Sejarah Islam' },
    { id: '5', name: 'Pak Budi', subject: 'Matematika' },
]

const MOCK_LESSONS: LessonSchedule[] = [
    // Period 4
    { id: '1', day: 'Monday', period: 4, subject: 'Fiqih', teacherId: 'Ust. Abdullah', className: '7A' },
    { id: '2', day: 'Monday', period: 4, subject: 'Bahasa Arab', teacherId: 'Ust. Rahman', className: '7B' },
    { id: '3', day: 'Monday', period: 4, subject: 'Tauhid', teacherId: 'Ust. Ahmad', className: '8A' },
    { id: '4', day: 'Monday', period: 4, subject: 'Matematika', teacherId: 'Pak Budi', className: '8B' },
    { id: '5', day: 'Monday', period: 4, subject: 'Sejarah Islam', teacherId: 'Usth. Siti', className: '9A' },
    { id: '6', day: 'Monday', period: 4, subject: 'Tahfidz', teacherId: 'Ust. Abdullah', className: '9B' },
    
    // Period 7 (matches index 7 in the bell schedule: "Jam Pelajaran 5" at 11:00)
    { id: '7', day: 'Monday', period: 7, subject: 'Bahasa Arab', teacherId: 'Ust. Rahman', className: '7A' },
    { id: '8', day: 'Monday', period: 7, subject: 'Tauhid', teacherId: 'Ust. Ahmad', className: '7B' },
    { id: '9', day: 'Monday', period: 7, subject: 'Fiqih', teacherId: 'Ust. Abdullah', className: '8A' },
    { id: '10', day: 'Monday', period: 7, subject: 'Sejarah Islam', teacherId: 'Usth. Siti', className: '8B' },
    { id: '11', day: 'Monday', period: 7, subject: 'Tahfidz', teacherId: 'Ust. Rahman', className: '9A' },
    { id: '12', day: 'Monday', period: 7, subject: 'Matematika', teacherId: 'Pak Budi', className: '9B' },
]

interface LessonState {
    teachers: Teacher[]
    lessons: LessonSchedule[]
    getCurrentLessons: (period: number) => LessonSchedule[]
    addLesson: (lesson: Omit<LessonSchedule, 'id'>) => void
    deleteLesson: (id: string) => void
    addTeacher: (name: string, subject: string) => void
    deleteTeacher: (id: string) => void
}

export const useLessonStore = create<LessonState>()(
    persist(
        (set, get) => ({
            teachers: MOCK_TEACHERS,
            lessons: MOCK_LESSONS,
            getCurrentLessons: (period) => {
                const state = get()
                const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
                const currentDay = days[new Date().getDay()]
                return state.lessons.filter(l => l.day === currentDay && l.period === period)
            },
            addLesson: (lesson) => set((state) => ({
                lessons: [...state.lessons, { ...lesson, id: Math.random().toString(36).substr(2, 9) }]
            })),
            deleteLesson: (id) => set((state) => ({
                lessons: state.lessons.filter(l => l.id !== id)
            })),
            addTeacher: (name, subject) => set((state) => ({
                teachers: [...state.teachers, { id: Math.random().toString(36).substr(2, 9), name, subject }]
            })),
            deleteTeacher: (id) => set((state) => ({
                teachers: state.teachers.filter(t => t.id !== id)
            })),
        }),
        {
            name: 'lesson-storage-v4',
            storage: createJSONStorage(() => ipcStorage),
        }
    )
)

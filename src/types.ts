export type BellType = 'regular' | 'exam' | 'event'

export interface BellSchedule {
    id: string
    name: string
    type: BellType
    items: BellItem[]
    isDefault?: boolean
}

export interface BellItem {
    id: string
    time: string // HH:mm format
    endTime?: string // Optional explicit end time HH:mm
    name: string
    audioFile?: string
    color?: string
}

export interface Employee {
    id: string
    name: string
    role: 'ustadz' | 'ustadzah' | 'staff' | 'security'
    nip?: string
}

export interface AttendanceLog {
    id: string
    employeeId: string
    date: string // YYYY-MM-DD
    checkIn?: string // HH:mm
    checkOut?: string // HH:mm
    status: 'present' | 'sick' | 'permission' | 'alpha'
}

export interface Teacher {
    id: string
    name: string
    subject: string
}

export interface LessonSchedule {
    id: string
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
    period: number // 1, 2, 3... matching bell item index or time
    subject: string
    teacherId: string
    className: string
}

export interface AppSettings {
    runAtStartup: boolean
    minimizeToTray: boolean
    theme: 'emerald' | 'sapphire' | 'amethyst'
    schoolName: string
    schoolAddress: string
    runningText: string
    activeDays: string[] // 'Monday', 'Tuesday', etc.
    piketTeachers: string
    bankAccount: string
    bankName: string
}

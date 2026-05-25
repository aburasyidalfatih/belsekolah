import { useState } from 'react'
import { Plus, Trash, BookOpen, User, Calendar } from 'lucide-react'
import { useLessonStore } from '../stores/useLessonStore'
import { useSettingsStore } from '../stores/useSettingsStore' // Import settings
import { LessonSchedule } from '../types'
import { cn } from '../lib/utils'

const DAY_LABELS: Record<string, string> = {
    Monday: 'Senin',
    Tuesday: 'Selasa',
    Wednesday: 'Rabu',
    Thursday: 'Kamis',
    Friday: 'Jumat',
    Saturday: 'Sabtu',
    Sunday: 'Ahad'
}

// Order for sorting tabs (Sat-Fri for Pesantren usually, or just standard week)
const DAY_ORDER = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export function LessonView() {
    const { lessons, addLesson, deleteLesson, teachers } = useLessonStore()
    const { settings } = useSettingsStore() // Get settings

    // Filter available days based on settings
    const availableDays = DAY_ORDER.filter(day => settings.activeDays.includes(day))

    const [selectedDay, setSelectedDay] = useState<string>(availableDays[0] || 'Saturday')

    // Form State
    const [period, setPeriod] = useState(1)
    const [subject, setSubject] = useState('')
    const [teacherId, setTeacherId] = useState('') // Simple string for now
    const [className, setClassName] = useState('')

    const handleAdd = () => {
        if (!subject || !className) return

        addLesson({
            day: selectedDay as LessonSchedule['day'],
            period,
            subject,
            teacherId: teacherId || 'Guru',
            className
        })
        setSubject('')
        setTeacherId('')
        setClassName('')
    }

    const filteredLessons = lessons.filter(l => l.day === selectedDay).sort((a, b) => a.period - b.period)

    return (
        <div className="flex flex-col h-full gap-4">
            <div className="bg-card p-4 rounded-xl border shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                        Manajemen Jadwal Pelajaran
                    </h2>
                    <div className="flex bg-muted rounded-lg p-1 gap-1 overflow-x-auto max-w-[500px]">
                        {availableDays.map(day => (
                            <button
                                key={day}
                                onClick={() => setSelectedDay(day)}
                                className={cn(
                                    "px-3 py-1 text-xs font-medium rounded-md transition-all whitespace-nowrap",
                                    selectedDay === day
                                        ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                {DAY_LABELS[day]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add Form */}
                <div className="grid grid-cols-12 gap-3 items-end bg-muted/20 p-3 rounded-lg border">
                    <div className="col-span-1">
                        <label className="text-xs font-medium mb-1 block">Jam Ke</label>
                        <input
                            type="number" min="1" max="12"
                            className="w-full px-3 py-2 bg-background border rounded-md text-sm"
                            value={period}
                            onChange={e => setPeriod(parseInt(e.target.value))}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="text-xs font-medium mb-1 block">Mata Pelajaran</label>
                        <input
                            type="text" placeholder="Contoh: Fiqih"
                            className="w-full px-3 py-2 bg-background border rounded-md text-sm"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="text-xs font-medium mb-1 block">Guru Pengampu</label>
                        <div className="relative">
                            <User className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <input
                                type="text" placeholder="Nama Ustadz..." list="teachers-list"
                                className="w-full pl-8 pr-3 py-2 bg-background border rounded-md text-sm"
                                value={teacherId}
                                onChange={e => setTeacherId(e.target.value)}
                            />
                            <datalist id="teachers-list">
                                {teachers.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </datalist>
                        </div>
                    </div>
                    <div className="col-span-2">
                        <label className="text-xs font-medium mb-1 block">Kelas</label>
                        <input
                            type="text" placeholder="7A"
                            className="w-full px-3 py-2 bg-background border rounded-md text-sm"
                            value={className}
                            onChange={e => setClassName(e.target.value)}
                        />
                    </div>
                    <div className="col-span-3">
                        <button
                            onClick={handleAdd}
                            disabled={!subject || !className}
                            className="w-full py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus className="h-4 w-4" /> Tambah Jadwal
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-card rounded-xl border shadow-sm overflow-hidden flex-1 flex flex-col">
                <div className="p-4 border-b bg-muted/5 font-medium">
                    Daftar Pelajaran - {DAY_LABELS[selectedDay]}
                </div>
                <div className="flex-1 overflow-y-auto">
                    {filteredLessons.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                            <Calendar className="h-16 w-16 mb-4 stroke-1" />
                            <p>Belum ada jadwal pelajaran untuk hari ini</p>
                        </div>
                    ) : (
                        <div className="divide-y relative">
                            {filteredLessons.map(lesson => (
                                <div key={lesson.id} className="p-4 flex items-center hover:bg-muted/20 transition-colors group">
                                    <div className="w-16 flex flex-col items-center justify-center p-2 bg-muted/30 rounded-lg mr-4 border">
                                        <span className="text-xs text-muted-foreground uppercase">Jam Ke</span>
                                        <span className="text-xl font-bold font-mono">{lesson.period}</span>
                                    </div>
                                    <div className="flex-1 grid grid-cols-3 gap-4">
                                        <div>
                                            <div className="text-xs text-muted-foreground uppercase mb-0.5">Mapel</div>
                                            <div className="font-semibold">{lesson.subject}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-muted-foreground uppercase mb-0.5">Guru</div>
                                            <div className="text-sm">{teachers.find(t => t.id === lesson.teacherId)?.name || lesson.teacherId}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-muted-foreground uppercase mb-0.5">Kelas</div>
                                            <div className="text-sm px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded inline-block font-medium">
                                                {lesson.className}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteLesson(lesson.id)}
                                        className="p-2 text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                        <Trash className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

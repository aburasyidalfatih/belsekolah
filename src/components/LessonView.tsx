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
        <div className="flex flex-col h-full gap-5">
            {/* Form & Day Tab Panel */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-6 border border-white/5 shadow-xl flex flex-col gap-5 relative z-10 animate-in fade-in duration-300">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                    <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        Manajemen Jadwal Pelajaran
                    </h2>
                    <div className="flex bg-black/35 rounded-xl p-1 gap-1 border border-white/5 overflow-x-auto max-w-[500px]">
                        {availableDays.map(day => (
                            <button
                                key={day}
                                onClick={() => setSelectedDay(day)}
                                className={cn(
                                    "px-4 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap",
                                    selectedDay === day
                                        ? "bg-primary text-primary-foreground shadow-lg"
                                        : "text-slate-400 hover:text-slate-200"
                                )}
                            >
                                {DAY_LABELS[day]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add Form */}
                <div className="grid grid-cols-12 gap-3 items-end bg-black/25 p-5 rounded-2xl border border-white/5">
                    <div className="col-span-2">
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Jam Ke</label>
                        <input
                            type="number" min="1" max="12"
                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
                            value={period}
                            onChange={e => setPeriod(parseInt(e.target.value))}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Mata Pelajaran</label>
                        <input
                            type="text" placeholder="Contoh: Fiqih"
                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Guru Pengampu</label>
                        <div className="relative">
                            <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text" placeholder="Nama Ustadz..." list="teachers-list"
                                className="w-full pl-10 pr-3 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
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
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Kelas</label>
                        <input
                            type="text" placeholder="7A"
                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
                            value={className}
                            onChange={e => setClassName(e.target.value)}
                        />
                    </div>
                    <div className="col-span-2">
                        <button
                            onClick={handleAdd}
                            disabled={!subject || !className}
                            className="w-full py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 h-[42px] shadow-lg shadow-primary/20"
                        >
                            <Plus className="h-4 w-4" /> Tambah
                        </button>
                    </div>
                </div>
            </div>

            {/* List View Panel */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 shadow-xl overflow-hidden flex-1 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col">
                <div className="p-5 border-b border-white/5 bg-black/20 font-bold text-slate-300 flex items-center justify-between">
                    <span>Daftar Pelajaran - Hari {DAY_LABELS[selectedDay]}</span>
                    <span className="text-xs px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary rounded-full font-bold">{filteredLessons.length} Pelajaran</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {filteredLessons.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 italic py-12">
                            <Calendar className="h-16 w-16 mb-4 stroke-1 text-slate-600" />
                            <p>Belum ada jadwal pelajaran untuk hari ini</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredLessons.map(lesson => (
                                <div key={lesson.id} className="p-4 bg-black/20 border border-white/5 rounded-2xl flex items-center hover:bg-white/5 transition-all duration-300 group">
                                    <div className="w-16 flex flex-col items-center justify-center p-2.5 bg-primary/10 rounded-xl mr-5 border border-primary/20 shadow-inner">
                                        <span className="text-[10px] text-primary/70 uppercase font-bold">Jam Ke</span>
                                        <span className="text-2xl font-black font-mono text-primary leading-none mt-1">{lesson.period}</span>
                                    </div>
                                    <div className="flex-1 grid grid-cols-3 gap-4">
                                        <div>
                                            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Mata Pelajaran</div>
                                            <div className="font-bold text-slate-200 text-base">{lesson.subject}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Guru Pengampu</div>
                                            <div className="text-slate-300 text-sm font-semibold">{teachers.find(t => t.id === lesson.teacherId)?.name || lesson.teacherId}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Target Kelas</div>
                                            <div className="text-sm px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-xl inline-block font-black font-mono">
                                                {lesson.className}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteLesson(lesson.id)}
                                        className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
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

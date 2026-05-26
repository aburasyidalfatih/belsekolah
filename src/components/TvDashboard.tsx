import { useEffect, useState } from 'react'
import { Moon, Calendar as CalendarIcon, Users, BookOpen, Maximize, Bell, Heart, QrCode, UserCheck } from 'lucide-react'
import { cn, getHijriDate } from '../lib/utils'
import { useAttendanceStore } from '../stores/useAttendanceStore'
import { useLessonStore } from '../stores/useLessonStore'
import { useSettingsStore } from '../stores/useSettingsStore'
import { useScheduleStore } from '../stores/useScheduleStore'

export function TvDashboard() {
    const [time, setTime] = useState(new Date())
    const { getTodayStats, attendance, employees } = useAttendanceStore()
    const { getCurrentLessons } = useLessonStore()
    const { settings } = useSettingsStore()
    const stats = getTodayStats()

    const marqueeText = settings.runningText || "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat Datang di SchoolPro TV."
    const marqueeDuration = Math.max(15, Math.round(marqueeText.length * 0.18))

    const todayString = new Date().toISOString().split('T')[0]
    const presentTeachers = (attendance || [])
        .filter(r => r.date === todayString && r.status === 'present')
        .map(r => {
            const emp = employees.find(e => e.id === r.employeeId)
            return {
                id: r.id,
                employeeName: emp ? emp.name : 'Unknown',
                employeeId: r.employeeId
            }
        })

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    const timeString = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const dateString = time.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const hijriString = getHijriDate(time)

    const { activeScheduleId, schedules } = useScheduleStore()
    const activeSchedule = schedules.find(s => s.id === activeScheduleId)

    let currentPeriod = 0
    let nextItem: { id: string; time: string; name: string } | null = null

    if (activeSchedule && activeSchedule.items.length > 0) {
        const nowMinutes = time.getHours() * 60 + time.getMinutes()
        const sortedItems = [...activeSchedule.items].sort((a, b) => {
            const [aH, aM] = a.time.split(':').map(Number)
            const [bH, bM] = b.time.split(':').map(Number)
            return (aH * 60 + aM) - (bH * 60 + bM)
        })

        for (let i = 0; i < sortedItems.length; i++) {
            const [h, m] = sortedItems[i].time.split(':').map(Number)
            if (nowMinutes >= (h * 60 + m)) {
                currentPeriod = i + 1 // 1-based index representing current period
            }
        }

        nextItem = sortedItems.find(item => {
            const [h, m] = item.time.split(':').map(Number)
            return (h * 60 + m) > nowMinutes
        }) || null
    }

    // Get distinct classes from all lessons to build the grid
    const { lessons } = useLessonStore() // Need full list to derive unique classes

    // Get all unique class names set in the system, sorted alphabetically
    const allClasses = Array.from(new Set(lessons.map(l => l.className))).sort()

    // If no classes found (empty data), show some placeholders or message
    const displayClasses = allClasses.length > 0 ? allClasses : ['7A', '7B', '8A', '8B', '9A', '9B']

    const activeLessons = getCurrentLessons(currentPeriod > 0 ? currentPeriod : 1)

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => console.log(err))
        } else {
            if (document.exitFullscreen) document.exitFullscreen()
        }
    }

    return (
        <div className="h-full flex flex-col gap-4 bg-background text-foreground p-4 font-sans selection:bg-amber-500/30 overflow-hidden relative group">
            {/* Background Ornament */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none" />
            
            {/* Fullscreen Toggle */}
            <button 
                onClick={toggleFullScreen}
                className="absolute top-4 right-4 z-50 p-3 rounded-full bg-white/5 hover:bg-white/20 transition-colors opacity-0 group-hover:opacity-100 text-white/50 hover:text-white"
                title="Toggle Fullscreen"
            >
                <Maximize className="h-6 w-6" />
            </button>

            {/* 1. Header: Identity, Clock & Running Text */}
            <div className="flex gap-4 h-24 shrink-0 relative z-10">
                {/* Logo & Identity */}
                <div className="w-[400px] bg-gradient-to-r from-primary/30 to-primary/10 rounded-2xl p-4 flex items-center gap-5 border border-primary/20 relative overflow-hidden shadow-2xl group">
                    <div className="absolute -right-6 -bottom-6 opacity-5 rotate-12 transition-transform group-hover:scale-110 duration-1000"><Moon size={100} /></div>

                    <div className="h-16 w-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg border border-primary/20 shrink-0">
                        <Moon className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <h1 className="text-xl font-bold font-serif tracking-wide text-amber-50 drop-shadow-sm truncate">{settings.schoolName}</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="h-px w-6 bg-amber-500/50"></span>
                            <p className="text-primary text-[10px] font-bold uppercase tracking-wider">Sistem Bel, Jadwal dan Presensi Sekolah</p>
                        </div>
                    </div>
                </div>

                {/* Clock & Date */}
                <div className="flex-1 bg-black/20 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-primary/20 shadow-xl relative overflow-hidden">
                    <div className="flex flex-col justify-center h-full pl-6 z-10 border-l-2 border-primary/30">
                        <div className="text-xl text-slate-200 font-medium flex items-center gap-3">
                            <CalendarIcon className="h-5 w-5 text-amber-400" /> {dateString}
                        </div>
                        <div className="text-lg text-primary/80 font-serif italic mt-1">
                            {hijriString}
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2 z-10 pr-6">
                        <div className="text-7xl font-bold font-mono text-white tracking-tighter drop-shadow-[0_0_25px_rgba(var(--primary),0.2)]">
                            {timeString}
                        </div>
                        <span className="text-xl text-primary font-medium animate-pulse">WIB</span>
                    </div>
                </div>
            </div>

            {/* Running Text */}
            <div className="bg-primary/20 p-0 rounded-xl border-y border-primary/30 relative overflow-hidden shrink-0 shadow-lg z-10">
                <div className="bg-primary/10 absolute inset-0 z-0" />
                <div 
                    style={{ animationDuration: `${marqueeDuration}s` }}
                    className="animate-marquee whitespace-nowrap text-amber-200 text-lg font-medium flex items-center gap-8 py-2.5 relative z-10"
                >
                    <span className="text-2xl">📢</span>
                    <span>{marqueeText}</span>
                    <span className="text-primary/50 mx-4">•</span>
                    <span>Selamat Datang di {settings.schoolName || 'SchoolPro TV'}</span>
                </div>
            </div>

            {/* 2. Main Body */}
            <div className="flex-1 grid grid-cols-12 gap-5 min-h-0 relative z-10">

                {/* Left: Active Lesson Grid (8 cols) */}
                <div className="col-span-9 bg-black/20 rounded-2xl border border-white/5 p-5 flex flex-col shadow-2xl backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <BookOpen className="h-6 w-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Kegiatan Belajar Mengajar</h2>
                                <p className="text-xs text-slate-400">Monitoring Kelas Real-time</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 bg-black/30 px-4 py-2 rounded-xl border border-white/5">
                            <span className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Sedang Berlangsung</span>
                            <div className="px-3 py-1 bg-primary text-primary-foreground rounded-lg text-lg font-bold shadow-[0_0_15px_rgba(var(--primary),0.4)] animate-pulse">
                                JAM KE-{currentPeriod > 0 ? currentPeriod : '-'}
                            </div>
                        </div>
                    </div>

                    {/* Grid of Classes */}
                    <div className="grid grid-cols-4 lg:grid-cols-5 gap-3 content-start overflow-y-auto pr-1">
                        {displayClasses.map((cls) => {
                            const lesson = activeLessons.find(l => l.className === cls)
                            return (
                                <div key={cls} className={cn(
                                    "rounded-xl p-4 border flex flex-col gap-2 relative overflow-hidden group transition-all duration-300 hover:scale-[1.02]",
                                    lesson
                                        ? "bg-gradient-to-br from-primary/20 to-slate-900 border-primary/40 shadow-lg"
                                        : "bg-black/10 border-dashed border-white/10 hover:border-white/20 transition-colors"
                                )}>
                                    <div className="flex justify-between items-start">
                                        <span className="text-3xl font-bold text-white/90 font-mono tracking-tighter">{cls}</span>
                                        {lesson && <div className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.8)] animate-ping" />}
                                    </div>

                                    {lesson ? (
                                        <div className="mt-1">
                                            <div className="text-base font-bold text-amber-300 leading-snug truncate">{lesson.subject}</div>
                                            <div className="text-xs text-primary/70 flex items-center gap-1.5 mt-1 truncate font-medium">
                                                <Users className="h-3 w-3" /> {lesson.teacherId}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-auto flex items-center justify-between">
                                            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Istirahat</span>
                                            <span className="text-lg opacity-25">☕</span>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Inner Bottom Marquee for Present Teachers */}
                    <div className="mt-auto pt-5">
                        <div className="h-14 bg-black/40 border border-white/5 rounded-xl flex items-center overflow-hidden shadow-inner relative">
                            <div className="bg-primary/30 text-white px-5 h-full flex items-center font-bold text-xs shrink-0 shadow-[5px_0_15px_rgba(0,0,0,0.5)] uppercase tracking-wider gap-2 border-r border-primary/30 relative z-20">
                                <Users className="h-4 w-4 text-primary" /> Guru & Staff Hadir
                            </div>
                            <div className="flex-1 overflow-hidden relative flex items-center h-full z-10">
                                <div 
                                    style={{ animationDuration: `${Math.max(12, Math.round(presentTeachers.length * 4.5))}s` }}
                                    className="animate-marquee whitespace-nowrap text-slate-200 text-lg font-medium flex items-center gap-10 absolute"
                                >
                                    {presentTeachers.length > 0 ? presentTeachers.map((t, i) => (
                                        <div key={i} className="flex items-center gap-2.5">
                                            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.8)]"></span>
                                            {t.employeeName}
                                        </div>
                                    )) : (
                                        <span className="opacity-50 italic">Belum ada data kehadiran hari ini</span>
                                    )}
                                    <span className="w-20"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Sidebar Info (4 cols) */}
                <div className="col-span-3 flex flex-col gap-3 h-full min-h-0">

                    {/* Guru Piket Info */}
                    <div className="bg-slate-900 rounded-2xl p-4 border border-primary/30 flex items-center gap-4 shadow-[0_0_15px_rgba(var(--primary),0.1)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-xl -mr-8 -mt-8" />
                        <div className="bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg shrink-0 z-10">
                            <UserCheck className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex flex-col z-10 min-w-0">
                            <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-0.5">Guru Piket Hari Ini</h3>
                            <div className="text-sm font-bold text-white truncate" title={settings.piketTeachers || 'Belum Diatur'}>
                                {settings.piketTeachers || 'Belum Diatur'}
                            </div>
                        </div>
                    </div>

                    {/* Attendance Summary */}
                    <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col gap-2 shadow-lg">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Kehadiran Guru</h3>
                        <div className="flex gap-2">
                            <div className="flex-1 bg-primary/10 rounded-xl p-3 text-center border border-primary/20">
                                <div className="text-3xl font-bold text-primary">{stats.present}</div>
                                <div className="text-[10px] text-primary/50 uppercase">Hadir</div>
                            </div>
                            <div className="flex-1 bg-red-500/10 rounded-xl p-3 text-center border border-red-500/20">
                                <div className="text-3xl font-bold text-red-400">{stats.absent}</div>
                                <div className="text-[10px] text-red-200/50 uppercase">Belum</div>
                            </div>
                        </div>
                    </div>

                    {/* Next Agenda Info */}
                    {nextItem && (
                        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col gap-2 shadow-lg relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 rounded-full blur-xl -mr-8 -mt-8" />
                            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1 flex items-center gap-2">
                                <Bell className="h-4 w-4 animate-bounce" />
                                Agenda Berikutnya
                            </h3>
                            <div className="flex items-end justify-between">
                                <div className="text-lg font-bold text-white truncate max-w-[140px]" title={nextItem.name}>{nextItem.name}</div>
                                <div className="text-2xl font-mono text-amber-400 font-bold drop-shadow-md">{nextItem.time}</div>
                            </div>
                        </div>
                    )}

                    {/* Donation / Infaq Info */}
                    <div className="flex-1 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl p-3 border border-slate-800 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden min-h-0">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-50" />

                        <div className="mb-2 p-2 bg-white rounded-xl shadow-lg shrink-0">
                            <QrCode className="h-16 w-16 2xl:h-20 2xl:w-20 text-slate-900" />
                        </div>

                        <h3 className="font-bold text-amber-400 text-sm 2xl:text-base mb-1 flex items-center gap-2">
                            <Heart className="h-4 w-4 fill-amber-400" />
                            Infaq Pembangunan
                        </h3>
                        <p className="text-[10px] text-slate-400 mb-2 px-2 hidden 2xl:block leading-tight">
                            Scan QRIS untuk menyalurkan infaq terbaik Anda bagi pengembangan sekolah.
                        </p>

                        <div className="w-full bg-white/5 rounded-lg p-2 text-left mt-auto shrink-0">
                            <div className="text-[9px] text-slate-500 uppercase font-bold mb-0.5">Transfer Bank</div>
                            <div className="font-mono text-primary text-sm 2xl:text-base font-bold truncate">{settings.bankAccount || '-'}</div>
                            <div className="text-[9px] 2xl:text-[10px] text-white truncate">{settings.bankName || '-'}</div>
                        </div>
                    </div>

                </div>
            </div>

            {/* CSS for Marquee */}
            <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
        </div>
    )
}

import { useEffect, useState } from 'react'
import { Bell, Volume2, Square, Moon } from 'lucide-react'
import { cn, getHijriDate } from '../lib/utils'

import { useScheduleStore } from '../stores/useScheduleStore'
import { audioManager } from '../services/audioManager'

export function Dashboard() {
    const [time, setTime] = useState(new Date())
    const { activeScheduleId, schedules } = useScheduleStore()

    // Update clock every second
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    // Formatters with Indonesian locale
    const timeString = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const secondsString = time.toLocaleTimeString('id-ID', { second: '2-digit' })
    const dateString = time.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const hijriString = getHijriDate(time)

    const activeSchedule = schedules.find(s => s.id === activeScheduleId)
    
    // Process schedule data
    let nextBellTime = '--:--'
    let nextBellName = 'Tidak ada kegiatan'
    let minsUntilNext = 0
    let progressPercent = 0
    let items: Array<{ time: string; name: string; status: string }> = []
    
    if (activeSchedule) {
        const nowMinutes = time.getHours() * 60 + time.getMinutes()
        const sortedItems = [...activeSchedule.items].sort((a, b) => {
            const [aH, aM] = a.time.split(':').map(Number)
            const [bH, bM] = b.time.split(':').map(Number)
            return (aH * 60 + aM) - (bH * 60 + bM)
        })

        let activeIndex = -1
        for (let i = 0; i < sortedItems.length; i++) {
            const [h, m] = sortedItems[i].time.split(':').map(Number)
            if (nowMinutes >= (h * 60 + m)) {
                activeIndex = i
            }
        }

        if (activeIndex + 1 < sortedItems.length) {
            const next = sortedItems[activeIndex + 1]
            nextBellTime = next.time
            nextBellName = next.name
            const [nH, nM] = next.time.split(':').map(Number)
            minsUntilNext = (nH * 60 + nM) - nowMinutes
            
            if (activeIndex >= 0) {
                const curr = sortedItems[activeIndex]
                const [cH, cM] = curr.time.split(':').map(Number)
                const totalDuration = (nH * 60 + nM) - (cH * 60 + cM)
                const passedDuration = nowMinutes - (cH * 60 + cM)
                progressPercent = totalDuration > 0 ? (passedDuration / totalDuration) * 100 : 0
            } else {
                progressPercent = 0
            }
        }

        items = sortedItems.map((item, i) => {
            let status = 'upcoming'
            if (i < activeIndex) status = 'passed'
            if (i === activeIndex) status = 'active'
            return { time: item.time, name: item.name, status }
        })
    }

    const playManualBell = () => {
        let soundSrc = 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg'
        if (activeSchedule) {
            const itemWithAudio = activeSchedule.items.find(i => i.audioFile)
            if (itemWithAudio && itemWithAudio.audioFile) {
                soundSrc = itemWithAudio.audioFile
            }
        }
        audioManager.play(soundSrc)
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Clock Card */}
                <div className="col-span-2 bg-gradient-to-br from-primary/30 to-primary/10 backdrop-blur-2xl rounded-[2rem] p-8 text-primary-foreground shadow-[0_8px_32px_rgba(var(--primary),0.2)] border border-primary/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-700 blur-[2px]">
                        <Moon className="w-32 h-32 text-amber-400" />
                    </div>

                    <div className="text-slate-200 font-medium mb-1 text-lg">{dateString}</div>
                    <div className="text-amber-400 font-serif mb-4 text-md opacity-90">{hijriString}</div>

                    <div className="flex items-baseline gap-2 text-white">
                        <div className="text-7xl font-bold tracking-tighter tabular-nums">{timeString}</div>
                        <div className="text-4xl opacity-60 font-medium tabular-nums">:{secondsString}</div>
                    </div>

                    <div className="mt-6 flex items-center gap-3">
                        <span className="px-3 py-1.5 bg-white/10 rounded-lg text-sm font-medium backdrop-blur-sm flex items-center gap-2 border border-white/10">
                            <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                            Jadwal: {activeSchedule ? activeSchedule.name : 'Belum diatur'}
                        </span>
                    </div>
                </div>

                {/* Next Bell */}
                <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-7 border border-white/5 shadow-xl flex flex-col justify-between hover:border-primary/30 hover:bg-slate-900/60 transition-all duration-500 group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary to-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-muted-foreground font-medium text-sm uppercase tracking-wider">Kegiatan Berikutnya</h3>
                            <Bell className="h-4 w-4 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="text-4xl font-bold mt-2 text-foreground">{nextBellTime}</div>
                        <div className="text-lg text-primary font-medium mt-1">{nextBellName}</div>
                    </div>

                    <div className="mt-6">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                            <span>Menuju Waktu</span>
                            <span>{minsUntilNext} menit lagi</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                            <div className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(100, progressPercent)}%` }} />
                        </div>
                    </div>
                </div>

                {/* Quick Controls */}
                <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-7 border border-white/5 shadow-xl flex flex-col relative overflow-hidden transition-all duration-500">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-amber-500 to-orange-300 shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                    <h3 className="text-muted-foreground font-medium text-sm uppercase tracking-wider mb-4">Kontrol Santri</h3>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                        <button 
                            onClick={playManualBell}
                            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground p-3 rounded-lg text-sm font-medium transition-colors flex flex-col items-center justify-center gap-2 group">
                            <div className="p-2 bg-white/20 rounded-full group-hover:scale-110 transition-transform">
                                <Volume2 className="h-5 w-5" />
                            </div>
                            Bunyikan Bel
                        </button>
                        <button 
                            onClick={() => audioManager.stop()}
                            className="bg-destructive/10 hover:bg-destructive/20 text-destructive p-3 rounded-lg text-sm font-medium transition-colors flex flex-col items-center justify-center gap-2 group">
                            <div className="p-2 bg-background/50 rounded-full group-hover:scale-110 transition-transform">
                                <Square className="h-5 w-5 fill-current" />
                            </div>
                            Hentikan Bel
                        </button>
                    </div>
                </div>
            </div>

            {/* Today's Schedule List */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 shadow-xl overflow-hidden flex-1 flex flex-col">
                <div className="p-5 border-b border-white/5 bg-black/20 flex items-center justify-between">
                    <h3 className="font-semibold flex items-center gap-2 text-primary">
                        <Moon className="h-5 w-5" />
                        Agenda Hari Ini
                    </h3>
                    <span className="text-xs text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full font-medium">{items.length} Kegiatan</span>
                </div>
                <div className="divide-y divide-white/5 max-h-[300px] overflow-y-auto">
                    {items.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">Belum ada agenda untuk jadwal ini.</div>
                    ) : items.map((item, i) => (
                        <div key={i} className={cn(
                            "p-4 flex items-center justify-between transition-colors",
                            item.status === 'active' ? "bg-primary/5 border-l-4 border-l-primary" : "hover:bg-muted/50 border-l-4 border-l-transparent"
                        )}>
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-3 h-3 rounded-full ring-4 ring-offset-4 ring-offset-slate-950 shadow-[0_0_10px_currentColor]",
                                    item.status === 'passed' ? "bg-slate-600 ring-slate-800 text-slate-600" :
                                        item.status === 'active' ? "bg-primary ring-primary/20 text-primary animate-pulse" : "bg-amber-400 ring-amber-400/20 text-amber-400"
                                )} />
                                <div className="flex flex-col ml-2">
                                    <span className={cn("font-mono font-bold text-lg leading-none", item.status === 'passed' && "text-muted-foreground line-through opacity-70")}>{item.time}</span>
                                </div>
                                <span className={cn("font-medium", item.status === 'passed' && "text-muted-foreground opacity-70")}>{item.name}</span>
                            </div>
                            {item.status === 'active' && <span className="text-[10px] bg-primary text-primary-foreground px-2 py-1 rounded-full font-bold uppercase tracking-wider">Sedang Berlangsung</span>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

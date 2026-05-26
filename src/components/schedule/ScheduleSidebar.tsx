import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '../../lib/utils'

interface ScheduleSidebarProps {
  schedules: any[]
  activeScheduleId: string | null
  setActiveScheduleId: (id: string) => void
  addSchedule: (name: string) => void
}

export function ScheduleSidebar({ schedules, activeScheduleId, setActiveScheduleId, addSchedule }: ScheduleSidebarProps) {
  const [isAddingSchedule, setIsAddingSchedule] = useState(false)
  const [newScheduleName, setNewScheduleName] = useState('')

  const handleAddSchedule = () => {
    setIsAddingSchedule(true)
    setNewScheduleName('')
  }

  const handleSave = () => {
    if (newScheduleName) {
      addSchedule(newScheduleName)
      setIsAddingSchedule(false)
    }
  }

  return (
    <div className="w-64 bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 shadow-xl flex flex-col overflow-hidden relative z-10">
      <div className="p-5 border-b border-white/5 bg-black/20 flex items-center justify-between">
        <h3 className="font-bold text-sm text-slate-300">Daftar Jadwal</h3>
        <button
          onClick={handleAddSchedule}
          className="h-6 w-6 hover:bg-white/5 rounded flex items-center justify-center transition-colors text-slate-400 hover:text-white"
          title="Tambah Jadwal Baru"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {isAddingSchedule && (
          <div className="w-full text-left p-3 rounded-xl text-sm bg-black/25 border border-primary/20 flex flex-col gap-2 mb-2">
            <input
              type="text"
              autoFocus
              placeholder="Nama Jadwal..."
              className="w-full bg-black/20 border border-white/10 rounded-lg px-2 py-1.5 outline-none focus:ring-2 ring-primary/50 text-slate-200 text-xs"
              value={newScheduleName}
              onChange={(e) => setNewScheduleName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
                else if (e.key === 'Escape') setIsAddingSchedule(false)
              }}
            />
            <div className="flex justify-end gap-1">
              <button onClick={() => setIsAddingSchedule(false)} className="px-2 py-1 text-[10px] font-semibold text-slate-400 hover:bg-white/5 rounded transition-colors">Batal</button>
              <button
                onClick={handleSave}
                className="px-2 py-1 text-[10px] bg-primary text-primary-foreground font-bold rounded transition-colors disabled:opacity-50"
                disabled={!newScheduleName}
              >
                Simpan
              </button>
            </div>
          </div>
        )}
        {schedules.map(schedule => (
          <button
            key={schedule.id}
            onClick={() => setActiveScheduleId(schedule.id)}
            className={cn(
              "w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center justify-between border border-transparent",
              activeScheduleId === schedule.id
                ? "bg-primary/10 text-primary border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.05)]"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            )}
          >
            <span className="truncate">{schedule.name}</span>
            {activeScheduleId === schedule.id && <div className="h-1.5 w-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_8px_currentColor]" />}
          </button>
        ))}
      </div>
    </div>
  )
}

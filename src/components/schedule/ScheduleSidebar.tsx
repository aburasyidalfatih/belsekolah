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
    <div className="w-64 bg-card rounded-xl border shadow-sm flex flex-col overflow-hidden">
      <div className="p-4 border-b bg-muted/5 flex items-center justify-between">
        <h3 className="font-semibold text-sm">Daftar Jadwal</h3>
        <button
          onClick={handleAddSchedule}
          className="h-6 w-6 hover:bg-muted rounded flex items-center justify-center transition-colors"
          title="Tambah Jadwal Baru"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isAddingSchedule && (
          <div className="w-full text-left px-3 py-2 rounded-lg text-sm bg-muted/30 border border-primary/20 flex flex-col gap-2 mb-2">
            <input
              type="text"
              autoFocus
              placeholder="Nama Jadwal..."
              className="w-full bg-background border rounded px-2 py-1 outline-none focus:ring-2 ring-primary/20"
              value={newScheduleName}
              onChange={(e) => setNewScheduleName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
                else if (e.key === 'Escape') setIsAddingSchedule(false)
              }}
            />
            <div className="flex justify-end gap-1">
              <button onClick={() => setIsAddingSchedule(false)} className="px-2 py-1 text-xs text-muted-foreground hover:bg-muted rounded transition-colors">Batal</button>
              <button
                onClick={handleSave}
                className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded transition-colors disabled:opacity-50"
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
              "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-between group",
              activeScheduleId === schedule.id
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="truncate">{schedule.name}</span>
            {activeScheduleId === schedule.id && <div className="h-1.5 w-1.5 bg-white rounded-full" />}
          </button>
        ))}
      </div>
    </div>
  )
}

import { Trash, Save } from 'lucide-react'
import { toast } from 'sonner'
import { useScheduleStore } from '../stores/useScheduleStore'
import { BellItem } from '../types'
import { ScheduleSidebar } from './schedule/ScheduleSidebar'
import { ScheduleItemForm } from './schedule/ScheduleItemForm'
import { ScheduleList } from './schedule/ScheduleList'

export function ScheduleEditor() {
    const { schedules, activeScheduleId, setActiveScheduleId, updateScheduleItems, addSchedule, deleteSchedule } = useScheduleStore()
    const activeSchedule = schedules.find(s => s.id === activeScheduleId) || schedules[0]

    const handleDeleteSchedule = () => {
        if (schedules.length <= 1) {
            toast.error('Minimal harus ada 1 jadwal tersisa.')
            return
        }
        
        toast('Yakin ingin menghapus jadwal ini?', {
            action: {
                label: 'Hapus',
                onClick: () => {
                    deleteSchedule(activeSchedule.id)
                    const remaining = schedules.find(s => s.id !== activeSchedule.id)
                    if (remaining) setActiveScheduleId(remaining.id)
                    toast.success('Jadwal berhasil dihapus')
                }
            },
            cancel: {
                label: 'Batal',
                onClick: () => {}
            }
        })
    }

    const handleAddItem = (newItem: BellItem) => {
        const updatedItems = [...activeSchedule.items, newItem].sort((a, b) => a.time.localeCompare(b.time))
        updateScheduleItems(activeSchedule.id, updatedItems)
        toast.success(`Kegiatan ${newItem.name} ditambahkan`)
    }

    const handleUpdateItems = (updatedItems: BellItem[]) => {
        updateScheduleItems(activeSchedule.id, updatedItems)
    }

    return (
        <div className="flex h-full gap-6">
            <ScheduleSidebar
                schedules={schedules}
                activeScheduleId={activeScheduleId}
                setActiveScheduleId={setActiveScheduleId}
                addSchedule={(name) => {
                    addSchedule(name)
                    toast.success('Jadwal baru ditambahkan')
                }}
            />

            <div className="flex-1 bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 shadow-xl flex flex-col overflow-hidden relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-5 border-b border-white/5 bg-black/20 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-white">{activeSchedule.name}</h2>
                        <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
                            {activeSchedule.type === 'regular' ? 'Jadwal Harian' : 'Jadwal Khusus'} • {activeSchedule.items.length} Kegiatan
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => toast.success('Disimpan secara otomatis!')}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/10"
                        >
                            <Save className="h-4 w-4" />
                            Simpan
                        </button>
                        <button 
                            onClick={handleDeleteSchedule}
                            title="Hapus Jadwal"
                            className="flex items-center gap-2 px-3.5 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 hover:bg-red-500/20 transition-all"
                        >
                            <Trash className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <ScheduleItemForm onAdd={handleAddItem} />

                <div className="flex-1 overflow-y-auto">
                    <ScheduleList items={activeSchedule.items} onUpdate={handleUpdateItems} />
                </div>
            </div>
        </div>
    )
}

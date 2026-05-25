import { useState } from 'react'
import { Plus, Clock, Music } from 'lucide-react'
import { BellItem } from '../../types'

interface ScheduleItemFormProps {
  onAdd: (item: BellItem) => void
}

export function ScheduleItemForm({ onAdd }: ScheduleItemFormProps) {
  const [time, setTime] = useState('07:00')
  const [endTime, setEndTime] = useState('')
  const [name, setName] = useState('')
  const [audioFile, setAudioFile] = useState('')

  const handleAdd = () => {
    if (!name) return

    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      time,
      endTime: endTime || undefined,
      name,
      audioFile: audioFile || undefined,
      color: 'blue'
    })

    setName('')
    setAudioFile('')
  }

  return (
    <div className="p-4 bg-muted/20 border-b flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-background border rounded-lg px-3 py-2 focus-within:ring-2 ring-primary/20">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <input
            type="time"
            className="bg-transparent border-none outline-none text-sm font-mono w-24"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <span className="text-muted-foreground">-</span>
          <input
            type="time"
            className="bg-transparent border-none outline-none text-sm font-mono w-24"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            title="Opsional: Jam Selesai"
          />
        </div>
        <input
          type="text"
          placeholder="Nama Kegiatan (mis: Sholat Dhuha)"
          className="flex-1 bg-background border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 ring-primary/20"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button
          onClick={handleAdd}
          disabled={!name || (Boolean(endTime) && endTime <= time)}
          className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </button>
      </div>
      <div className="flex items-center gap-2 pl-2 opacity-80 hover:opacity-100 transition-opacity">
        <Music className="h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="File Audio Bel (Opsional)"
          className="flex-1 max-w-sm bg-background border rounded px-3 py-1.5 text-xs outline-none focus:ring-2 ring-primary/20"
          value={audioFile}
          onChange={(e) => setAudioFile(e.target.value)}
        />
        <label className="cursor-pointer bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground px-3 py-1.5 rounded border text-xs transition-colors">
          Pilih File
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                setAudioFile((file as File & { path?: string }).path || file.name)
              }
            }}
          />
        </label>
      </div>
    </div>
  )
}

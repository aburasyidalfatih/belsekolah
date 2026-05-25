import { useState } from 'react'
import { Clock, Check, X, Music, Play, Square, Edit2, Trash } from 'lucide-react'
import { toast } from 'sonner'
import { BellItem } from '../../types'

interface ScheduleListProps {
  items: BellItem[]
  onUpdate: (items: BellItem[]) => void
}

export function ScheduleList({ items, onUpdate }: ScheduleListProps) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [editItemTime, setEditItemTime] = useState('')
  const [editEndTime, setEditEndTime] = useState('')
  const [editItemName, setEditItemName] = useState('')
  const [editAudioFile, setEditAudioFile] = useState('')

  const [playingItemId, setPlayingItemId] = useState<string | null>(null)
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null)

  const handleEditItem = (item: BellItem) => {
    setEditingItemId(item.id)
    setEditItemTime(item.time)
    setEditEndTime(item.endTime || '')
    setEditItemName(item.name)
    setEditAudioFile(item.audioFile || '')
  }

  const handleSaveEdit = () => {
    if (!editItemName) return
    const updatedItems = items.map(i =>
      i.id === editingItemId ? { ...i, time: editItemTime, endTime: editEndTime || undefined, name: editItemName, audioFile: editAudioFile || undefined } : i
    ).sort((a, b) => a.time.localeCompare(b.time))
    onUpdate(updatedItems)
    setEditingItemId(null)
    toast.success('Kegiatan berhasil diperbarui')
  }

  const handleDeleteItem = (itemId: string) => {
    const updatedItems = items.filter(i => i.id !== itemId)
    onUpdate(updatedItems)
    toast.success('Kegiatan dihapus')
  }

  const handlePlayAudio = async (item: BellItem) => {
    if (playingItemId === item.id && currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
      setPlayingItemId(null)
      setCurrentAudio(null)
      return
    }

    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
    }

    let soundSrc = item.audioFile || 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg'

    if (soundSrc && !soundSrc.startsWith('http') && window.electronAPI) {
      const dataUri = await window.electronAPI.readAudioFile(soundSrc)
      if (dataUri) {
        soundSrc = dataUri
      } else {
        toast.error('File audio tidak ditemukan atau tidak dapat dibaca di: ' + soundSrc)
        return
      }
    }

    const audio = new Audio(soundSrc)
    audio.onended = () => {
      setPlayingItemId(null)
      setCurrentAudio(null)
    }
    audio.play().catch(e => {
      console.error('Failed to play audio', e)
      toast.error('Gagal memutar audio. Pastikan file valid atau ada koneksi internet (jika bawaan).')
      setPlayingItemId(null)
      setCurrentAudio(null)
    })

    setCurrentAudio(audio)
    setPlayingItemId(item.id)
  }

  if (items.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 p-8">
        <Clock className="h-16 w-16 mb-4 stroke-1" />
        <p>Belum ada kegiatan</p>
      </div>
    )
  }

  const sortedItems = [...items].sort((a, b) => {
    const timeA = a.time.split(':').map(Number)
    const timeB = b.time.split(':').map(Number)
    return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1])
  })

  return (
    <div className="divide-y text-foreground">
      {sortedItems.map((item, idx) => {
        const nextItem = sortedItems[idx + 1]
        const defaultEndTime = nextItem ? nextItem.time : 'Selesai'
        return (
          <div key={item.id} className="p-4 flex items-center justify-between hover:bg-muted/30 group transition-colors">
            {editingItemId === item.id ? (
              <div className="flex-1 flex flex-col gap-2 w-full">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <input
                      type="time"
                      className="bg-background border rounded px-3 py-1.5 text-sm font-mono w-24 outline-none focus:ring-2 ring-primary/20"
                      value={editItemTime}
                      onChange={(e) => setEditItemTime(e.target.value)}
                    />
                    <span className="text-muted-foreground">-</span>
                    <input
                      type="time"
                      className="bg-background border rounded px-3 py-1.5 text-sm font-mono w-24 outline-none focus:ring-2 ring-primary/20"
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.target.value)}
                      title="Opsional: Jam Selesai"
                    />
                  </div>
                  <input
                    type="text"
                    className="flex-1 bg-background border rounded px-3 py-1.5 text-sm outline-none focus:ring-2 ring-primary/20"
                    value={editItemName}
                    onChange={(e) => setEditItemName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveEdit}
                      disabled={!editItemName || (Boolean(editEndTime) && editEndTime <= editItemTime)}
                      className="p-2 text-green-500 hover:bg-green-500/10 disabled:opacity-50 rounded-lg transition-colors" title="Simpan Perubahan">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => setEditingItemId(null)} className="p-2 text-muted-foreground hover:bg-muted rounded-lg transition-colors" title="Batal">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-2">
                  <Music className="h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="File Audio Bel (Opsional)"
                    className="flex-1 max-w-sm bg-background border rounded px-3 py-1.5 text-xs outline-none focus:ring-2 ring-primary/20"
                    value={editAudioFile}
                    onChange={(e) => setEditAudioFile(e.target.value)}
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
                          setEditAudioFile((file as File & { path?: string }).path || file.name)
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="font-mono text-base font-medium bg-muted/50 px-3 py-1.5 rounded flex items-center gap-2 text-primary">
                    <span>{item.time}</span>
                    <span className="text-muted-foreground opacity-50">-</span>
                    <span className={(!item.endTime && !nextItem) ? 'text-sm opacity-70' : ''}>
                      {item.endTime || defaultEndTime}
                    </span>
                  </div>
                  <div className="font-medium">{item.name}</div>
                </div>
                <div className={`flex items-center gap-2 transition-opacity ${playingItemId === item.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  <button
                    onClick={() => handlePlayAudio(item)}
                    className={`p-2 rounded-lg transition-colors ${playingItemId === item.id ? 'text-red-500 hover:bg-red-500/10' : 'text-green-500 hover:bg-green-500/10'}`}
                    title={playingItemId === item.id ? "Hentikan Audio" : "Test Audio Bel"}
                  >
                    {playingItemId === item.id ? (
                      <Square className="h-4 w-4" fill="currentColor" />
                    ) : (
                      <Play className="h-4 w-4" fill="currentColor" />
                    )}
                  </button>
                  <button
                    onClick={() => handleEditItem(item)}
                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    title="Edit Kegiatan"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    title="Hapus Kegiatan"
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

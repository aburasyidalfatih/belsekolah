import { useState } from 'react'
import { School, Calendar, Users, Plus, Trash, Check, Palette, Sliders } from 'lucide-react'
import { useSettingsStore } from '../stores/useSettingsStore'
import { useLessonStore } from '../stores/useLessonStore'
import { cn } from '../lib/utils'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const DAY_LABELS: Record<string, string> = {
    Monday: 'Senin',
    Tuesday: 'Selasa',
    Wednesday: 'Rabu',
    Thursday: 'Kamis',
    Friday: 'Jumat',
    Saturday: 'Sabtu',
    Sunday: 'Ahad'
}

export function SettingsView() {
    const { settings, updateSettings, toggleDay } = useSettingsStore()
    const { teachers, addTeacher, deleteTeacher } = useLessonStore()

    const [activeSection, setActiveSection] = useState<'general' | 'teachers' | 'theme'>('general')
    const [newTeacherName, setNewTeacherName] = useState('')
    const [newTeacherSubject, setNewTeacherSubject] = useState('')

    const handleAddTeacher = () => {
        if (newTeacherName && newTeacherSubject) {
            addTeacher(newTeacherName, newTeacherSubject)
            setNewTeacherName('')
            setNewTeacherSubject('')
        }
    }

    return (
        <div className="flex flex-col h-full gap-6">
            <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
                <SettingsIcon className="h-6 w-6" />
                Pengaturan Sistem
            </h2>

            <div className="flex items-start gap-8 flex-1 overflow-hidden relative z-10">
                {/* Settings Sidebar */}
                <div className="w-72 flex flex-col gap-3">
                    <button
                        onClick={() => setActiveSection('general')}
                        className={cn(
                            "flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-semibold transition-all duration-300 text-left relative overflow-hidden group border",
                            activeSection === 'general'
                                ? "bg-primary/20 text-primary border-primary/30 shadow-[0_0_20px_rgba(var(--primary),0.15)]"
                                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                        )}
                    >
                        <div className={cn("p-2 rounded-xl transition-colors", activeSection === 'general' ? "bg-primary text-white shadow-lg" : "bg-white/5")}>
                            <School className="h-5 w-5" />
                        </div>
                        Profil & Hari Sekolah
                    </button>
                    <button
                        onClick={() => setActiveSection('teachers')}
                        className={cn(
                            "flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-semibold transition-all duration-300 text-left relative overflow-hidden group border",
                            activeSection === 'teachers'
                                ? "bg-primary/20 text-primary border-primary/30 shadow-[0_0_20px_rgba(var(--primary),0.15)]"
                                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                        )}
                    >
                        <div className={cn("p-2 rounded-xl transition-colors", activeSection === 'teachers' ? "bg-primary text-white shadow-lg" : "bg-white/5")}>
                            <Users className="h-5 w-5" />
                        </div>
                        Data Master Guru
                    </button>
                    <button
                        onClick={() => setActiveSection('theme')}
                        className={cn(
                            "flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-semibold transition-all duration-300 text-left relative overflow-hidden group border",
                            activeSection === 'theme'
                                ? "bg-primary/20 text-primary border-primary/30 shadow-[0_0_20px_rgba(var(--primary),0.15)]"
                                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                        )}
                    >
                        <div className={cn("p-2 rounded-xl transition-colors", activeSection === 'theme' ? "bg-primary text-white shadow-lg" : "bg-white/5")}>
                            <Palette className="h-5 w-5" />
                        </div>
                        Tampilan & Tema
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 h-full overflow-y-auto pr-2">

                    {activeSection === 'general' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* School Profile */}
                            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 border border-white/5 shadow-xl space-y-6">
                                <h3 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4 text-primary">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <School className="h-6 w-6 text-primary" />
                                    </div>
                                    Identitas Pesantren
                                </h3>
                                <div className="grid gap-6">
                                    <div className="grid gap-2">
                                        <label className="text-sm font-bold text-slate-300">Nama Pesantren</label>
                                        <input
                                            type="text"
                                            value={settings.schoolName}
                                            onChange={(e) => updateSettings({ schoolName: e.target.value })}
                                            className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium transition-all focus:bg-black/40"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <label className="text-sm font-bold text-slate-300">Alamat Lengkap</label>
                                        <textarea
                                            value={settings.schoolAddress}
                                            onChange={(e) => updateSettings({ schoolAddress: e.target.value })}
                                            className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium h-24 transition-all focus:bg-black/40 resize-none"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <label className="text-sm font-bold text-slate-300">Running Text (TV Display)</label>
                                        <textarea
                                            value={settings.runningText}
                                            onChange={(e) => updateSettings({ runningText: e.target.value })}
                                            className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium h-24 transition-all focus:bg-black/40 resize-none"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <label className="text-sm font-bold text-slate-300">Guru Piket Hari Ini (TV Display)</label>
                                        <input
                                            type="text"
                                            value={settings.piketTeachers || ''}
                                            onChange={(e) => updateSettings({ piketTeachers: e.target.value })}
                                            className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium transition-all focus:bg-black/40"
                                            placeholder="Contoh: Pak Budi & Usth. Siti"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <label className="text-sm font-bold text-slate-300">Nomor Rekening Infaq (TV Display)</label>
                                            <input
                                                type="text"
                                                value={settings.bankAccount || ''}
                                                onChange={(e) => updateSettings({ bankAccount: e.target.value })}
                                                className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium transition-all focus:bg-black/40"
                                                placeholder="Contoh: 7123-4567-8901"
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <label className="text-sm font-bold text-slate-300">Bank & Atas Nama (TV Display)</label>
                                            <input
                                                type="text"
                                                value={settings.bankName || ''}
                                                onChange={(e) => updateSettings({ bankName: e.target.value })}
                                                className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 font-medium transition-all focus:bg-black/40"
                                                placeholder="Contoh: BSI a.n SchoolPro Academy"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* School Days */}
                            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 border border-white/5 shadow-xl space-y-6">
                                <h3 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4 text-primary">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Calendar className="h-6 w-6 text-primary" />
                                    </div>
                                    Hari Pembelajaran Aktif
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {DAYS.map(day => (
                                        <button
                                            key={day}
                                            onClick={() => toggleDay(day)}
                                            className={cn(
                                                "flex items-center justify-between p-3 rounded-lg border transition-all",
                                                settings.activeDays.includes(day)
                                                    ? "bg-primary/10 border-primary text-primary"
                                                    : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted"
                                            )}
                                        >
                                            <span className="font-medium">{DAY_LABELS[day]}</span>
                                            {settings.activeDays.includes(day) && (
                                                <div className="h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                                                    <Check className="h-3 w-3 text-white" />
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    * Jadwal pelajaran hanya akan ditampilkan pada hari yang dicentang.
                                </p>
                            </div>

                            {/* Integrasi Sistem & Desktop */}
                            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 border border-white/5 shadow-xl space-y-6">
                                <h3 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4 text-primary">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Sliders className="h-6 w-6 text-primary" />
                                    </div>
                                    Integrasi Sistem & Desktop
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Run at Startup Toggle */}
                                    <div className="flex items-center justify-between p-5 bg-black/20 border border-white/5 rounded-2xl hover:border-primary/20 transition-all duration-300">
                                        <div className="flex flex-col gap-1 pr-4">
                                            <span className="font-bold text-slate-200 text-sm">Jalankan Saat Startup</span>
                                            <span className="text-xs text-muted-foreground">Membuka aplikasi bel secara otomatis saat komputer sekolah dinyalakan.</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => updateSettings({ runAtStartup: !settings.runAtStartup })}
                                            className={cn(
                                                "w-12 h-6 rounded-full transition-colors relative outline-none flex items-center p-0.5",
                                                settings.runAtStartup ? "bg-primary" : "bg-slate-700"
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "bg-white w-5 h-5 rounded-full transition-transform shadow-md",
                                                    settings.runAtStartup ? "transform translate-x-6" : ""
                                                )}
                                            />
                                        </button>
                                    </div>

                                    {/* Minimize to Tray Toggle */}
                                    <div className="flex items-center justify-between p-5 bg-black/20 border border-white/5 rounded-2xl hover:border-primary/20 transition-all duration-300">
                                        <div className="flex flex-col gap-1 pr-4">
                                            <span className="font-bold text-slate-200 text-sm">Minimalkan ke System Tray</span>
                                            <span className="text-xs text-muted-foreground">Menyembunyikan aplikasi ke system tray saat tombol keluar 'X' diklik agar bel tetap aktif.</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => updateSettings({ minimizeToTray: !settings.minimizeToTray })}
                                            className={cn(
                                                "w-12 h-6 rounded-full transition-colors relative outline-none flex items-center p-0.5",
                                                settings.minimizeToTray ? "bg-primary" : "bg-slate-700"
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "bg-white w-5 h-5 rounded-full transition-transform shadow-md",
                                                    settings.minimizeToTray ? "transform translate-x-6" : ""
                                                )}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'teachers' && (
                        <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 border border-white/5 shadow-xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h3 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4 text-primary">
                                <div className="p-2 bg-primary/10 rounded-lg">
                                    <Users className="h-6 w-6 text-primary" />
                                </div>
                                Data Master Ustadz & Pengajar
                            </h3>

                            {/* Add Form */}
                            <div className="flex gap-4 items-end bg-black/25 p-5 rounded-2xl border border-white/5">
                                <div className="flex-1">
                                    <label className="text-xs font-bold text-slate-300 mb-1.5 block">Nama Lengkap</label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Ust. Abdullah, Lc."
                                        value={newTeacherName}
                                        onChange={(e) => setNewTeacherName(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs font-bold text-slate-300 mb-1.5 block">Mapel Utama/Keahlian</label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Fiqih / Tahfidz"
                                        value={newTeacherSubject}
                                        onChange={(e) => setNewTeacherSubject(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:ring-2 ring-primary/50 outline-none text-slate-200 text-sm transition-all focus:bg-black/40"
                                    />
                                </div>
                                <button
                                    onClick={handleAddTeacher}
                                    disabled={!newTeacherName}
                                    className="px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary rounded-xl text-sm font-semibold transition-all flex items-center gap-2 h-[42px] shadow-lg shadow-primary/20"
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah Data
                                </button>
                            </div>

                            {/* List */}
                            <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/20">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-white/5 border-b border-white/5">
                                        <tr>
                                            <th className="px-6 py-3.5 font-bold text-slate-300">Nama Pengajar</th>
                                            <th className="px-6 py-3.5 font-bold text-slate-300">Mapel Utama</th>
                                            <th className="px-6 py-3.5 font-bold text-slate-300 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {teachers.map(teacher => (
                                            <tr key={teacher.id} className="hover:bg-white/5 transition-colors group">
                                                <td className="px-6 py-3.5 font-medium text-slate-200">{teacher.name}</td>
                                                <td className="px-6 py-3.5 text-slate-400">{teacher.subject}</td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <button
                                                        onClick={() => deleteTeacher(teacher.id)}
                                                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {teachers.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-12 text-center text-slate-500 italic">
                                                    Belum ada data pengajar. Silakan tambah data baru.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeSection === 'theme' && (
                        <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 border border-white/5 shadow-xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h3 className="text-xl font-bold flex items-center gap-3 border-b border-white/10 pb-4 text-primary">
                                <div className="p-2 bg-primary/10 rounded-lg">
                                    <Palette className="h-6 w-6 text-primary" />
                                </div>
                                Tema Warna Premium
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Emerald */}
                                <button
                                    onClick={() => updateSettings({ theme: 'emerald' })}
                                    className={cn(
                                        "flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all relative overflow-hidden group",
                                        settings.theme === 'emerald'
                                            ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                                            : "border-white/10 bg-black/20 hover:bg-black/40"
                                    )}
                                >
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-700 shadow-lg flex items-center justify-center">
                                        {settings.theme === 'emerald' && <Check className="h-6 w-6 text-white" />}
                                    </div>
                                    <span className="font-bold text-slate-200">Emerald (Bawaan)</span>
                                </button>

                                {/* Sapphire */}
                                <button
                                    onClick={() => updateSettings({ theme: 'sapphire' })}
                                    className={cn(
                                        "flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all relative overflow-hidden group",
                                        settings.theme === 'sapphire'
                                            ? "border-blue-500 bg-blue-500/10 shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                                            : "border-white/10 bg-black/20 hover:bg-black/40"
                                    )}
                                >
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-600 shadow-lg flex items-center justify-center">
                                        {settings.theme === 'sapphire' && <Check className="h-6 w-6 text-white" />}
                                    </div>
                                    <span className="font-bold text-slate-200">Sapphire</span>
                                </button>

                                {/* Amethyst */}
                                <button
                                    onClick={() => updateSettings({ theme: 'amethyst' })}
                                    className={cn(
                                        "flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all relative overflow-hidden group",
                                        settings.theme === 'amethyst'
                                            ? "border-purple-500 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                                            : "border-white/10 bg-black/20 hover:bg-black/40"
                                    )}
                                >
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-600 shadow-lg flex items-center justify-center">
                                        {settings.theme === 'amethyst' && <Check className="h-6 w-6 text-white" />}
                                    </div>
                                    <span className="font-bold text-slate-200">Amethyst</span>
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    )
}

function SettingsIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}

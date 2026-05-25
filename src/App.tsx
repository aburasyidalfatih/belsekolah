import { useEffect, useState } from 'react'
import { Calendar, Settings, Home, Moon, Monitor, Users, BookOpen } from 'lucide-react'
import { cn } from './lib/utils'
import { Dashboard } from './components/Dashboard'
import { ScheduleEditor } from './components/ScheduleEditor'
import { TvDashboard } from './components/TvDashboard'
import { AttendanceView } from './components/AttendanceView'
import { LessonView } from './components/LessonView'
import { SettingsView } from './components/SettingsView'
import { schedulerService } from './services/scheduler'
import { useSettingsStore } from './stores/useSettingsStore'

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tv' | 'schedule' | 'attendance' | 'lesson' | 'settings'>('dashboard')
  const { settings } = useSettingsStore()

  useEffect(() => {
    schedulerService.start()
    return () => schedulerService.stop()
  }, [])

  // Check for TV mode via URL hash (for multi-window support)
  useEffect(() => {
    if (window.location.hash === '#/tv') {
      setActiveTab('tv')
    }

    let unsubscribeStore: (() => void) | null = null;
    if (window.electronAPI) {
      unsubscribeStore = window.electronAPI.onStoreChanged((key) => {
        // If settings changed and we are in a TV window, refresh to apply new theme instantly
        if (key === 'settings-storage' && window.location.hash === '#/tv') {
          window.location.reload()
        }
      })
    }

    return () => {
      if (unsubscribeStore) unsubscribeStore()
    }
  }, [])

  const openTvWindow = () => {
    if (window.electronAPI) {
      window.electronAPI.openTvWindow()
    } else {
      window.open(window.location.href + '#/tv', '_blank', 'width=1280,height=720,frame=false,nodeIntegration=yes')
    }
  }

  // If TV mode is active, render full screen without sidebar
  if (activeTab === 'tv') {
    return (
      <div className={`fixed inset-0 bg-background z-50 overflow-hidden dark theme-${settings.theme}`}>
        <TvDashboard />
      </div>
    )
  }

  const orbColors = {
    emerald: ['bg-emerald-600/20', 'bg-amber-500/10', 'bg-blue-500/10'],
    sapphire: ['bg-blue-600/20', 'bg-cyan-500/10', 'bg-indigo-500/10'],
    amethyst: ['bg-purple-600/20', 'bg-pink-500/10', 'bg-fuchsia-500/10']
  }
  const currentOrbs = orbColors[settings.theme] || orbColors.emerald

  return (
    <div className={`min-h-screen bg-[#020817] text-slate-100 flex flex-col font-sans select-none relative overflow-hidden dark theme-${settings.theme}`}>
      {/* Background Orbs for Premium Vibe */}
      <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full ${currentOrbs[0]} blur-[120px] pointer-events-none transition-colors duration-1000`} />
      <div className={`absolute bottom-[-10%] right-[-5%] w-[30%] h-[40%] rounded-full ${currentOrbs[1]} blur-[100px] pointer-events-none transition-colors duration-1000`} />
      <div className={`absolute top-[40%] right-[20%] w-[20%] h-[20%] rounded-full ${currentOrbs[2]} blur-[100px] pointer-events-none transition-colors duration-1000`} />

      {/* Header / Drag Region */}
      <div className="h-8 bg-black/40 backdrop-blur-md flex items-center justify-center text-[10px] text-white/40 app-drag-region font-bold tracking-widest uppercase z-20 border-b border-white/5">
        SchoolPro TV - Sistem Bel, Jadwal dan Presensi Sekolah
      </div>

      <div className="flex-1 flex overflow-hidden z-10">
        {/* Sidebar */}
        <aside className="w-72 border-r border-white/5 bg-slate-950/50 backdrop-blur-2xl p-5 flex flex-col gap-2 shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          <div className="mb-8 flex items-center gap-4 px-2 relative z-10">
            <div className="h-10 w-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-md text-primary-foreground">
              <Moon className="h-6 w-6" />
            </div>
            <div>
              <span className="font-bold text-lg block leading-none">SchoolPro TV</span>
              <span className="text-xs text-muted-foreground">Sistem Bel Pintar</span>
            </div>
          </div>

          <nav className="space-y-1">
            <NavButton
              active={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
              icon={<Home className="h-4 w-4" />}
            >
              Beranda
            </NavButton>

            <div className="pt-2 text-xs font-semibold text-muted-foreground px-3 uppercase tracking-wider">Manajemen</div>

            <NavButton
              active={activeTab === 'schedule'}
              onClick={() => setActiveTab('schedule')}
              icon={<Calendar className="h-4 w-4" />}
            >
              Jadwal Bel
            </NavButton>
            <NavButton
              active={activeTab === 'attendance'}
              onClick={() => setActiveTab('attendance')}
              icon={<Users className="h-4 w-4" />}
            >
              Absensi Asatidz
            </NavButton>
            <NavButton
              active={activeTab === 'lesson'}
              onClick={() => setActiveTab('lesson')}
              icon={<BookOpen className="h-4 w-4" />}
            >
              Jadwal Pelajaran
            </NavButton>

            <div className="pt-2 text-xs font-semibold text-muted-foreground px-3 uppercase tracking-wider">Display</div>

            <NavButton
              active={false}
              onClick={openTvWindow}
              icon={<Monitor className="h-4 w-4" />}
            >
              Buka Layar TV
            </NavButton>

            <NavButton
              active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              icon={<Settings className="h-4 w-4" />}
            >
              Pengaturan
            </NavButton>
          </nav>

          <div className="mt-auto">
            <div className="bg-card p-4 rounded-xl border shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full -mr-8 -mt-8" />
              <p className="text-xs text-muted-foreground mb-1">Status Sistem</p>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium">Aktif</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-transparent p-6 lg:p-8 block text-foreground relative z-10">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'schedule' && <ScheduleEditor />}
          {activeTab === 'attendance' && <AttendanceView />}
          {activeTab === 'lesson' && <LessonView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  )
}

function NavButton({ active, children, onClick, icon }: { active: boolean, children: React.ReactNode, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative overflow-hidden group",
        active
          ? "bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] ring-1 ring-primary/20"
          : "hover:bg-white/5 text-slate-400 hover:text-slate-100"
      )}
    >
      {active && <div className="absolute left-0 top-0 w-1 h-full bg-primary rounded-r-full shadow-[0_0_10px_rgba(var(--primary),0.8)]" />}
      {icon}
      {children}
    </button>
  )
}

export default App

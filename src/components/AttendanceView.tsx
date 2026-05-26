import { useState } from 'react'
import { useAttendanceStore } from '../stores/useAttendanceStore'
import { CheckCircle2, Search } from 'lucide-react'

export function AttendanceView() {
    const [searchQuery, setSearchQuery] = useState('')
    const { employees, attendance, checkIn, checkOut } = useAttendanceStore()
    const today = new Date().toISOString().split('T')[0]
    const [selectedDate, setSelectedDate] = useState(today)

    const getStatus = (empId: string) => {
        return attendance.find(a => a.employeeId === empId && a.date === selectedDate)
    }

    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (emp.nip && emp.nip.includes(searchQuery))
    )

    return (
        <div className="flex flex-col h-full gap-5">
            {/* Filter & Search Panel */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-2xl p-5 border border-white/5 shadow-xl flex justify-between items-center relative z-10 animate-in fade-in duration-300">
                <h2 className="text-xl font-bold text-white">Absensi Karyawan & Guru</h2>
                <div className="flex items-center gap-3">
                    <input 
                        type="date"
                        value={selectedDate}
                        max={today}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl text-sm outline-none focus:ring-2 ring-primary/50 text-slate-200 transition-all focus:bg-black/40"
                    />
                    <div className="relative w-64">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari Nama / NIP..."
                            className="w-full pl-10 pr-4 py-2.5 bg-black/20 border border-white/10 rounded-xl text-sm outline-none focus:ring-2 ring-primary/50 text-slate-200 transition-all focus:bg-black/40"
                        />
                    </div>
                </div>
            </div>

            {/* List Table Panel */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 shadow-xl overflow-hidden flex-1 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col">
                <table className="w-full text-sm text-left flex-1">
                    <thead className="bg-white/5 border-b border-white/5">
                        <tr>
                            <th className="px-6 py-4 font-bold text-slate-300">Karyawan</th>
                            <th className="px-6 py-4 font-bold text-slate-300">Jabatan / Peran</th>
                            <th className="px-6 py-4 font-bold text-slate-300 text-center">Check-In</th>
                            <th className="px-6 py-4 font-bold text-slate-300 text-center">Check-Out</th>
                            <th className="px-6 py-4 font-bold text-slate-300 text-right">Status / Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredEmployees.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">Tidak ada data karyawan.</td>
                            </tr>
                        ) : filteredEmployees.map(emp => {
                            const log = getStatus(emp.id)
                            return (
                                <tr key={emp.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4 font-medium text-slate-200">
                                        <div className="font-semibold text-base">{emp.name}</div>
                                        <div className="text-xs text-slate-400 mt-0.5">{emp.nip || 'NIP Tidak Terdaftar'}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="capitalize px-2.5 py-1 bg-white/5 text-slate-300 rounded-lg text-xs border border-white/5">{emp.role}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono font-semibold text-slate-200">
                                        {log?.checkIn || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono font-semibold text-slate-200">
                                        {log?.checkOut || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {selectedDate !== today ? (
                                            log ? (
                                                <span className="text-xs text-green-400 font-semibold flex items-center justify-end gap-1.5 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-xl w-max ml-auto shadow-sm">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Selesai
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-500 font-medium px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl w-max ml-auto inline-block">Tidak Hadir</span>
                                            )
                                        ) : (
                                            !log ? (
                                                <button
                                                    onClick={() => checkIn(emp.id)}
                                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 text-xs font-semibold transition-all shadow-lg shadow-primary/10"
                                                >
                                                    Masuk
                                                </button>
                                            ) : !log.checkOut ? (
                                                <button
                                                    onClick={() => checkOut(emp.id)}
                                                    className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 text-xs font-semibold transition-all shadow-lg shadow-amber-500/10"
                                                >
                                                    Pulang
                                                </button>
                                            ) : (
                                                <span className="text-xs text-green-400 font-semibold flex items-center justify-end gap-1.5 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-xl w-max ml-auto shadow-sm">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Selesai
                                                </span>
                                            )
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

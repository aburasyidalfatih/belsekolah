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
        <div className="flex flex-col h-full gap-4">
            <div className="bg-card p-4 rounded-xl border shadow-sm flex justify-between items-center">
                <h2 className="text-xl font-bold">Absensi Karyawan</h2>
                <div className="flex items-center gap-3">
                    <input 
                        type="date"
                        value={selectedDate}
                        max={today}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="px-3 py-2 bg-muted/50 rounded-lg text-sm outline-none focus:ring-2 ring-primary/20 transition-all border-none text-muted-foreground"
                    />
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari Nama / NIP..."
                        className="w-full pl-9 pr-4 py-2 bg-muted/50 rounded-lg text-sm outline-none focus:ring-2 ring-primary/20 transition-all"
                    />
                    </div>
                </div>
            </div>

            <div className="bg-card rounded-xl border shadow-sm overflow-hidden flex-1">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 border-b">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-muted-foreground">Karyawan</th>
                            <th className="px-6 py-4 font-semibold text-muted-foreground">Role</th>
                            <th className="px-6 py-4 font-semibold text-muted-foreground text-center">Check-In</th>
                            <th className="px-6 py-4 font-semibold text-muted-foreground text-center">Check-Out</th>
                            <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredEmployees.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Tidak ada data karyawan.</td>
                            </tr>
                        ) : filteredEmployees.map(emp => {
                            const log = getStatus(emp.id)
                            return (
                                <tr key={emp.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-6 py-4 font-medium">
                                        <div>{emp.name}</div>
                                        <div className="text-xs text-muted-foreground">{emp.nip}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="capitalize px-2 py-1 bg-muted rounded text-xs">{emp.role}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono">
                                        {log?.checkIn || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono">
                                        {log?.checkOut || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {selectedDate !== today ? (
                                            log ? (
                                                <span className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Selesai
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">Tidak Hadir</span>
                                            )
                                        ) : (
                                            !log ? (
                                                <button
                                                    onClick={() => checkIn(emp.id)}
                                                    className="px-3 py-1.5 bg-primary text-primary-foreground rounded hover:bg-primary/90 text-xs font-medium transition-colors"
                                                >
                                                    Masuk
                                                </button>
                                            ) : !log.checkOut ? (
                                                <button
                                                    onClick={() => checkOut(emp.id)}
                                                    className="px-3 py-1.5 bg-amber-500 text-white rounded hover:bg-amber-600 text-xs font-medium transition-colors"
                                                >
                                                    Pulang
                                                </button>
                                            ) : (
                                                <span className="text-xs text-muted-foreground flex items-center justify-end gap-1">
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

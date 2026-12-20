import React, { useState } from 'react'
import { UserCheck, Clock, UserX } from 'lucide-react'
import { useApp } from '../context/AppContext'
import CheckInCard from '../components/CheckInCard'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import { fmtDate, fmtTime, hoursBetween, isLate, todayStr } from '../utils/helpers'

const hrs = (r) => (r && r.checkOut ? `${hoursBetween(r.checkIn, r.checkOut).toFixed(1)} h` : '-')

function EmployeeView() {
  const { user, attendance } = useApp()
  const mine = attendance.filter((a) => a.empId === user.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30)
  const late = mine.filter((r) => isLate(r.checkIn)).length
  const done = mine.filter((r) => r.checkOut)
  const avg = done.length ? done.reduce((s, r) => s + hoursBetween(r.checkIn, r.checkOut), 0) / done.length : 0

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        <CheckInCard />
        <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4 content-start">
          <StatCard icon={UserCheck} label="Days present" value={mine.length} sub="last 30 records" tone="emerald" />
          <StatCard icon={Clock} label="Late arrivals" value={late} sub="after 10:00 AM" tone="amber" />
          <StatCard icon={Clock} label="Avg hours / day" value={avg.toFixed(1)} tone="indigo" />
        </div>
      </div>
      <div className="card overflow-x-auto">
        <div className="px-5 py-4 font-semibold border-b border-slate-200 dark:border-slate-800">My Attendance History</div>
        <table className="w-full">
          <thead><tr><th className="th">Date</th><th className="th">Check in</th><th className="th">Check out</th><th className="th">Hours</th><th className="th">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {mine.map((r) => (
              <tr key={r.id}>
                <td className="td">{fmtDate(r.date)}</td><td className="td">{fmtTime(r.checkIn)}</td>
                <td className="td">{fmtTime(r.checkOut)}</td><td className="td">{hrs(r)}</td>
                <td className="td"><Badge value={isLate(r.checkIn) ? 'late' : 'present'} /></td>
              </tr>
            ))}
            {mine.length === 0 && <tr><td colSpan="5" className="td text-center text-slate-500 py-10">No records yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminView() {
  const { employees, attendance, leaves } = useApp()
  const [date, setDate] = useState(todayStr())
  const staff = employees.filter((e) => e.role === 'employee' && e.status === 'active')

  const rows = staff.map((e) => {
    const r = attendance.find((a) => a.empId === e.id && a.date === date)
    const onLeave = leaves.some((l) => l.empId === e.id && l.status === 'approved' && l.from <= date && date <= l.to)
    const status = r ? (isLate(r.checkIn) ? 'late' : 'present') : onLeave ? 'onleave' : 'absent'
    return { e, r, status }
  })
  const n = (s) => rows.filter((x) => x.status === s).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Attendance</h2>
          <p className="text-sm text-slate-500">Daily attendance of all employees</p>
        </div>
        <input type="date" className="input !w-auto" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard icon={UserCheck} label="Present" value={n('present') + n('late')} tone="emerald" />
        <StatCard icon={Clock} label="Late" value={n('late')} tone="amber" />
        <StatCard icon={UserX} label="Absent" value={n('absent')} sub={`${n('onleave')} on leave`} tone="rose" />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-slate-200 dark:border-slate-800">
            <tr><th className="th">Employee</th><th className="th">Department</th><th className="th">Check in</th><th className="th">Check out</th><th className="th">Hours</th><th className="th">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map(({ e, r, status }) => (
              <tr key={e.id}>
                <td className="td"><div className="flex items-center gap-3"><Avatar name={e.name} color={e.color} size="h-8 w-8 text-xs" />{e.name}</div></td>
                <td className="td">{e.department}</td>
                <td className="td">{fmtTime(r?.checkIn)}</td><td className="td">{fmtTime(r?.checkOut)}</td>
                <td className="td">{hrs(r)}</td><td className="td"><Badge value={status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function Attendance() {
  const { user } = useApp()
  return user.role === 'admin' ? <AdminView /> : <EmployeeView />
}

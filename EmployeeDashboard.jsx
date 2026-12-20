import React from 'react'
import { Link } from 'react-router-dom'
import { ListChecks, Loader, CheckCheck, AlertTriangle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import CheckInCard from '../components/CheckInCard'
import { LEAVE_TYPES, LEAVE_QUOTA } from '../utils/constants'
import { fmtDate, todayStr, daysBetween } from '../utils/helpers'

export default function EmployeeDashboard() {
  const { user, tasks, leaves } = useApp()
  const mine = tasks.filter((t) => t.assignTo === user.id)
  const count = (s) => mine.filter((t) => t.status === s).length
  const pct = mine.length ? Math.round((count('completed') / mine.length) * 100) : 0
  const upcoming = mine
    .filter((t) => t.status === 'todo' || t.status === 'inprogress')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)
  const used = (type) =>
    leaves.filter((l) => l.empId === user.id && l.type === type && l.status === 'approved').reduce((s, l) => s + daysBetween(l.from, l.to), 0)

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col justify-center">
          <h2 className="text-2xl font-bold">Hello, {user.name.split(' ')[0]} 👋</h2>
          <p className="text-slate-500 text-sm mt-1">{user.designation} · {user.department}</p>
          <div className="card p-5 mt-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Overall task completion</span>
              <span className="text-slate-500">{pct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-2.5 rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
        <CheckInCard />
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={ListChecks} label="To Do" value={count('todo')} tone="sky" />
        <StatCard icon={Loader} label="In Progress" value={count('inprogress')} tone="amber" />
        <StatCard icon={CheckCheck} label="Completed" value={count('completed')} tone="emerald" />
        <StatCard icon={AlertTriangle} label="Failed" value={count('failed')} tone="rose" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Upcoming Deadlines</h3>
            <Link to="/tasks" className="text-sm text-indigo-600 hover:underline">View all</Link>
          </div>
          {upcoming.length === 0 && <p className="text-sm text-slate-500">You are all caught up. 🎉</p>}
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {upcoming.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{t.title}</p>
                  <p className={`text-xs ${t.dueDate < todayStr() ? 'text-red-500' : 'text-slate-500'}`}>
                    {t.dueDate < todayStr() ? 'Overdue · ' : 'Due '}{fmtDate(t.dueDate)}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0"><Badge value={t.priority} /><Badge value={t.status} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-4">Leave Balance</h3>
          <div className="space-y-4">
            {LEAVE_TYPES.map((type) => {
              const u = used(type)
              const q = LEAVE_QUOTA[type]
              return (
                <div key={type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{type}</span><span className="text-slate-500">{q - u} of {q} left</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${(u / q) * 100}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <Link to="/leaves" className="btn-ghost w-full mt-5">Apply for leave</Link>
        </div>
      </div>
    </div>
  )
}

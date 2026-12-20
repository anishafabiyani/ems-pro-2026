import React from 'react'
import { Users, UserCheck, ListChecks, Plane } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import Avatar from '../components/Avatar'
import { TASK_COLUMNS, CATEGORIES } from '../utils/constants'
import { todayStr, toDateStr, addDays, timeAgo } from '../utils/helpers'

const AXIS = { stroke: '#94a3b8', fontSize: 12 }

export default function AdminDashboard() {
  const { user, employees, tasks, attendance, leaves, activity } = useApp()
  const staff = employees.filter((e) => e.role === 'employee' && e.status === 'active')
  const today = todayStr()

  const presentToday = attendance.filter((a) => a.date === today && staff.some((e) => e.id === a.empId)).length
  const openTasks = tasks.filter((t) => t.status === 'todo' || t.status === 'inprogress').length
  const pendingLeaves = leaves.filter((l) => l.status === 'pending').length

  const statusData = TASK_COLUMNS.map((c) => ({ name: c.label, value: tasks.filter((t) => t.status === c.key).length, color: c.color }))
  const categoryData = CATEGORIES.map((c) => ({ name: c, Tasks: tasks.filter((t) => t.category === c).length }))
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6)
    return {
      name: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      Present: attendance.filter((a) => a.date === toDateStr(d)).length,
    }
  })
  const performers = staff
    .map((e) => {
      const mine = tasks.filter((t) => t.assignTo === e.id)
      return { e, done: mine.filter((t) => t.status === 'completed').length, total: mine.length }
    })
    .sort((a, b) => b.done - a.done)
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Good day, {user.name.split(' ')[0]} 👋</h2>
        <p className="text-slate-500 text-sm">Here is what is happening in your organization today.</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Active Employees" value={staff.length} tone="indigo" />
        <StatCard icon={UserCheck} label="Present Today" value={`${presentToday}/${staff.length}`} tone="emerald" />
        <StatCard icon={ListChecks} label="Open Tasks" value={openTasks} tone="amber" />
        <StatCard icon={Plane} label="Pending Leaves" value={pendingLeaves} tone="rose" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-2">Task Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {statusData.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-2">Attendance - Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
              <XAxis dataKey="name" {...AXIS} />
              <YAxis allowDecimals={false} {...AXIS} />
              <Tooltip />
              <Bar dataKey="Present" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-2">Tasks by Category</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
              <XAxis type="number" allowDecimals={false} {...AXIS} />
              <YAxis type="category" dataKey="name" width={90} {...AXIS} />
              <Tooltip />
              <Bar dataKey="Tasks" fill="#10b981" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-4">Top Performers</h3>
          <div className="space-y-4">
            {performers.map(({ e, done, total }) => (
              <div key={e.id} className="flex items-center gap-3">
                <Avatar name={e.name} color={e.color} size="h-8 w-8 text-xs" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm">
                    <span className="truncate">{e.name}</span>
                    <span className="text-slate-500">{done}/{total}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1">
                    <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-4">Recent Activity</h3>
          <ul className="space-y-3">
            {activity.slice(0, 6).map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                <div>
                  <p>{a.text}</p>
                  <p className="text-xs text-slate-400">{timeAgo(a.time)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

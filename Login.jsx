import React, { useState } from 'react'
import { Briefcase, Eye, EyeOff, Users, BarChart3, CalendarCheck } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Login() {
  const { login } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const r = login(email, password)
    if (!r.ok) setError(r.error)
  }
  const fill = (em, pw) => { setEmail(em); setPassword(pw); setError('') }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-indigo-600 to-violet-800 text-white">
        <div className="flex items-center gap-2 text-xl font-bold"><Briefcase /> EMS Pro</div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">Manage your team,<br />tasks and attendance<br />in one place.</h1>
          <ul className="mt-8 space-y-4 text-indigo-100">
            <li className="flex items-center gap-3"><Users size={20} /> Employee directory and role-based access</li>
            <li className="flex items-center gap-3"><BarChart3 size={20} /> Live analytics and task tracking board</li>
            <li className="flex items-center gap-3"><CalendarCheck size={20} /> Attendance check-in and leave approvals</li>
          </ul>
        </div>
        <p className="text-sm text-indigo-200">© {new Date().getFullYear()} EMS Pro. Built with React and Tailwind CSS.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm p-8">
          <h2 className="text-2xl font-bold">Welcome back 👋</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Sign in to your account</p>

          <label className="label">Email</label>
          <input required type="email" className="input mb-4" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />

          <label className="label">Password</label>
          <div className="relative mb-4">
            <input required type={show ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-slate-400">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
          <button className="btn-primary w-full">Sign in</button>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 mb-2">Demo accounts (click to fill)</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => fill('admin@ems.com', 'admin123')} className="btn-ghost flex-1 !py-1.5 text-xs">Admin</button>
              <button type="button" onClick={() => fill('arjun@ems.com', 'emp123')} className="btn-ghost flex-1 !py-1.5 text-xs">Employee</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, ListChecks, CalendarCheck, Plane, UserCircle, Sun, Moon, LogOut, Menu, Briefcase } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Avatar from './Avatar'

const TITLES = {
  '/': 'Dashboard', '/employees': 'Employees', '/tasks': 'Tasks',
  '/attendance': 'Attendance', '/leaves': 'Leave Management', '/profile': 'My Profile',
}

export default function Layout() {
  const { user, logout, theme, toggleTheme, toast } = useApp()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const isAdmin = user.role === 'admin'

  const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    ...(isAdmin ? [{ to: '/employees', label: 'Employees', icon: Users }] : []),
    { to: '/tasks', label: isAdmin ? 'Tasks' : 'My Tasks', icon: ListChecks },
    { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/leaves', label: 'Leaves', icon: Plane },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ]

  return (
    <div className="min-h-screen flex">
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center gap-2 px-6 h-16 border-b border-slate-200 dark:border-slate-800">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center"><Briefcase size={18} /></div>
          <span className="font-bold text-lg">EMS Pro</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} color={user.color} />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
          </div>
          <button onClick={logout} className="btn-ghost w-full mt-3"><LogOut size={16} /> Log out</button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-4 md:px-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button className="icon-btn lg:hidden" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <h1 className="text-lg font-semibold">{TITLES[pathname] || 'EMS Pro'}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-sm text-slate-500 mr-2">
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button onClick={toggleTheme} className="icon-btn" title="Toggle theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <main className="p-4 md:p-8 max-w-7xl w-full mx-auto"><Outlet /></main>
      </div>

      {toast && (
        <div key={toast.id} className={`fixed bottom-5 right-5 z-[60] rounded-lg px-4 py-3 text-sm text-white shadow-lg ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

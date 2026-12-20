import React, { createContext, useContext, useEffect, useState } from 'react'
import { seedData } from '../utils/seed'
import { uid, todayStr } from '../utils/helpers'
import { COLORS, STATUS_LABEL } from '../utils/constants'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const seed = seedData()

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) return JSON.parse(saved)
    } catch {}
    return initial
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  }, [key, value])
  return [value, setValue]
}

export function AppProvider({ children }) {
  const [employees, setEmployees] = usePersisted('ems_employees', seed.employees)
  const [tasks, setTasks] = usePersisted('ems_tasks', seed.tasks)
  const [attendance, setAttendance] = usePersisted('ems_attendance', seed.attendance)
  const [leaves, setLeaves] = usePersisted('ems_leaves', seed.leaves)
  const [activity, setActivity] = usePersisted('ems_activity', seed.activity)
  const [sessionId, setSessionId] = usePersisted('ems_session', null)
  const [theme, setTheme] = usePersisted('ems_theme', 'light')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  const user = employees.find((e) => e.id === sessionId && e.status === 'active') || null
  const notify = (msg, type = 'success') => setToast({ msg, type, id: uid() })
  const log = (text) => setActivity((a) => [{ id: uid(), text, time: new Date().toISOString() }, ...a].slice(0, 25))
  const nameOf = (id) => employees.find((e) => e.id === id)?.name || 'Unknown'
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  // ---------- Auth ----------
  const login = (email, password) => {
    const found = employees.find((e) => e.email.toLowerCase() === email.trim().toLowerCase() && e.password === password)
    if (!found) return { ok: false, error: 'Invalid email or password' }
    if (found.status !== 'active') return { ok: false, error: 'Your account is inactive. Contact admin.' }
    setSessionId(found.id)
    return { ok: true }
  }
  const logout = () => setSessionId(null)

  // ---------- Employees ----------
  const emailTaken = (email, exceptId) =>
    employees.some((e) => e.email.toLowerCase() === email.trim().toLowerCase() && e.id !== exceptId)

  const addEmployee = (data) => {
    if (emailTaken(data.email)) return { ok: false, error: 'An employee with this email already exists' }
    setEmployees((l) => [
      ...l,
      { ...data, email: data.email.trim(), id: uid(), salary: Number(data.salary) || 0, color: COLORS[l.length % COLORS.length] },
    ])
    log(`New employee ${data.name} added`)
    notify('Employee added')
    return { ok: true }
  }
  const updateEmployee = (id, patch, silent) => {
    if (patch.email && emailTaken(patch.email, id)) return { ok: false, error: 'This email is already used' }
    setEmployees((l) =>
      l.map((e) =>
        e.id === id ? { ...e, ...patch, salary: patch.salary !== undefined ? Number(patch.salary) || 0 : e.salary } : e
      )
    )
    if (!silent) notify('Saved successfully')
    return { ok: true }
  }
  const deleteEmployee = (id) => {
    const e = employees.find((x) => x.id === id)
    setEmployees((l) => l.filter((x) => x.id !== id))
    setTasks((l) => l.filter((x) => x.assignTo !== id))
    setAttendance((l) => l.filter((x) => x.empId !== id))
    setLeaves((l) => l.filter((x) => x.empId !== id))
    log(`Employee ${e?.name} removed`)
    notify('Employee removed')
  }

  // ---------- Tasks ----------
  const addTask = (data) => {
    setTasks((l) => [{ ...data, id: uid(), status: 'todo', createdAt: new Date().toISOString() }, ...l])
    log(`New task "${data.title}" assigned to ${nameOf(data.assignTo)}`)
    notify('Task created')
  }
  const updateTask = (id, patch) => {
    setTasks((l) => l.map((t) => (t.id === id ? { ...t, ...patch } : t)))
    notify('Task updated')
  }
  const moveTask = (id, status) => {
    const task = tasks.find((t) => t.id === id)
    if (!task || task.status === status) return
    setTasks((l) => l.map((t) => (t.id === id ? { ...t, status } : t)))
    log(`${nameOf(task.assignTo)} moved "${task.title}" to ${STATUS_LABEL[status]}`)
    notify(`Moved to ${STATUS_LABEL[status]}`)
  }
  const deleteTask = (id) => {
    setTasks((l) => l.filter((t) => t.id !== id))
    notify('Task deleted')
  }

  // ---------- Attendance ----------
  const todayRecord = user ? attendance.find((a) => a.empId === user.id && a.date === todayStr()) : null
  const checkIn = () => {
    if (!user || todayRecord) return
    setAttendance((l) => [...l, { id: uid(), empId: user.id, date: todayStr(), checkIn: new Date().toISOString(), checkOut: null }])
    log(`${user.name} checked in`)
    notify('Checked in successfully')
  }
  const checkOut = () => {
    if (!todayRecord || todayRecord.checkOut) return
    setAttendance((l) => l.map((a) => (a.id === todayRecord.id ? { ...a, checkOut: new Date().toISOString() } : a)))
    log(`${user.name} checked out`)
    notify('Checked out. Have a great evening!')
  }

  // ---------- Leaves ----------
  const applyLeave = (data) => {
    setLeaves((l) => [{ ...data, id: uid(), empId: user.id, status: 'pending', appliedOn: todayStr() }, ...l])
    log(`${user.name} applied for ${data.type} leave`)
    notify('Leave request submitted')
  }
  const setLeaveStatus = (id, status) => {
    const l = leaves.find((x) => x.id === id)
    setLeaves((list) => list.map((x) => (x.id === id ? { ...x, status } : x)))
    log(`${nameOf(l.empId)}'s ${l.type} leave was ${status}`)
    notify(`Leave ${status}`)
  }

  const resetData = () => {
    Object.keys(localStorage).filter((k) => k.startsWith('ems_')).forEach((k) => localStorage.removeItem(k))
    window.location.href = '/'
  }

  const value = {
    user, employees, tasks, attendance, leaves, activity, theme, toast, todayRecord,
    toggleTheme, notify, login, logout,
    addEmployee, updateEmployee, deleteEmployee,
    addTask, updateTask, moveTask, deleteTask,
    checkIn, checkOut, applyLeave, setLeaveStatus, resetData,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

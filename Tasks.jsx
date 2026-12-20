import React, { useState } from 'react'
import { Plus, Pencil, Trash2, Search, LayoutGrid, List } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import { CATEGORIES, PRIORITIES, TASK_COLUMNS } from '../utils/constants'
import { fmtDate, todayStr } from '../utils/helpers'

const BORDER = { high: 'border-l-red-500', medium: 'border-l-amber-500', low: 'border-l-emerald-500' }

function TaskForm({ task, staff, onSave, onClose }) {
  const [f, setF] = useState(
    task || { title: '', description: '', assignTo: staff[0]?.id || '', category: CATEGORIES[0], priority: 'medium', dueDate: todayStr() }
  )
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value })
  const submit = (e) => { e.preventDefault(); onSave(f) }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Title</label>
        <input required name="title" className="input" value={f.title} onChange={set} placeholder="e.g. Design landing page" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea required name="description" rows="3" className="input" value={f.description} onChange={set} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Assign to</label>
          <select name="assignTo" className="input" value={f.assignTo} onChange={set}>
            {staff.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <select name="category" className="input" value={f.category} onChange={set}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select name="priority" className="input" value={f.priority} onChange={set}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input required type="date" name="dueDate" className="input" value={f.dueDate} onChange={set} />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        <button className="btn-primary">{task ? 'Save changes' : 'Create task'}</button>
      </div>
    </form>
  )
}

function TaskCard({ t, isAdmin, assignee, onEdit, onDelete, onMove }) {
  const overdue = t.dueDate < todayStr() && t.status !== 'completed'
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
      className={`card border-l-4 ${BORDER[t.priority]} p-3 cursor-grab active:cursor-grabbing`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-sm">{t.title}</h4>
        {isAdmin && (
          <div className="flex shrink-0">
            <button onClick={() => onEdit(t)} className="icon-btn"><Pencil size={14} /></button>
            <button onClick={() => onDelete(t)} className="icon-btn hover:!text-red-500"><Trash2 size={14} /></button>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{t.description}</p>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{t.category}</span>
        <Badge value={t.priority} />
      </div>
      <div className="flex items-center justify-between mt-3 text-xs">
        <span className={overdue ? 'text-red-500 font-medium' : 'text-slate-500'}>
          {overdue ? 'Overdue · ' : 'Due '}{fmtDate(t.dueDate)}
        </span>
        {isAdmin && assignee && <Avatar name={assignee.name} color={assignee.color} size="h-6 w-6 text-[10px]" />}
      </div>
      <select value={t.status} onChange={(e) => onMove(t.id, e.target.value)} className="input mt-3 !py-1 text-xs">
        {TASK_COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
      </select>
    </div>
  )
}

export default function Tasks() {
  const { user, employees, tasks, addTask, updateTask, deleteTask, moveTask } = useApp()
  const isAdmin = user.role === 'admin'
  const [view, setView] = useState('board')
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [emp, setEmp] = useState('all')
  const [modal, setModal] = useState(null)

  const staff = employees.filter((e) => e.role === 'employee' && e.status === 'active')
  const byId = (id) => employees.find((e) => e.id === id)
  const visible = tasks.filter(
    (t) =>
      (isAdmin || t.assignTo === user.id) &&
      (priority === 'all' || t.priority === priority) &&
      (emp === 'all' || t.assignTo === emp) &&
      (t.title + t.description).toLowerCase().includes(search.toLowerCase())
  )

  const save = (f) => {
    if (modal.task) updateTask(modal.task.id, f)
    else addTask(f)
    setModal(null)
  }
  const remove = (t) => window.confirm(`Delete task "${t.title}"?`) && deleteTask(t.id)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">{isAdmin ? 'Task Board' : 'My Tasks'}</h2>
          <p className="text-sm text-slate-500">{isAdmin ? 'Create, assign and track tasks. Drag cards between columns.' : 'Drag cards or use the dropdown to update progress.'}</p>
        </div>
        {isAdmin && <button onClick={() => setModal({ task: null })} className="btn-primary"><Plus size={16} /> New Task</button>}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input !w-auto" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
        </select>
        {isAdmin && (
          <select className="input !w-auto" value={emp} onChange={(e) => setEmp(e.target.value)}>
            <option value="all">All employees</option>
            {staff.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        )}
        <div className="flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden">
          <button onClick={() => setView('board')} className={`px-3 ${view === 'board' ? 'bg-indigo-600 text-white' : ''}`}><LayoutGrid size={16} /></button>
          <button onClick={() => setView('list')} className={`px-3 ${view === 'list' ? 'bg-indigo-600 text-white' : ''}`}><List size={16} /></button>
        </div>
      </div>

      {view === 'board' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 items-start">
          {TASK_COLUMNS.map((col) => {
            const items = visible.filter((t) => t.status === col.key)
            return (
              <div
                key={col.key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { const id = e.dataTransfer.getData('text/plain'); if (id) moveTask(id, col.key) }}
                className="rounded-xl bg-slate-100/70 dark:bg-slate-900/60 p-3 min-h-[200px]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.color }} />
                    <h3 className="text-sm font-semibold">{col.label}</h3>
                  </div>
                  <span className="text-xs text-slate-500">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.map((t) => (
                    <TaskCard key={t.id} t={t} isAdmin={isAdmin} assignee={byId(t.assignTo)} onEdit={(x) => setModal({ task: x })} onDelete={remove} onMove={moveTask} />
                  ))}
                  {items.length === 0 && <p className="text-xs text-slate-400 text-center py-6">No tasks</p>}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="th">Task</th>
                {isAdmin && <th className="th">Assignee</th>}
                <th className="th">Category</th><th className="th">Priority</th><th className="th">Due</th><th className="th">Status</th>
                {isAdmin && <th className="th text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visible.map((t) => {
                const a = byId(t.assignTo)
                return (
                  <tr key={t.id}>
                    <td className="td font-medium">{t.title}</td>
                    {isAdmin && <td className="td">{a?.name}</td>}
                    <td className="td">{t.category}</td>
                    <td className="td"><Badge value={t.priority} /></td>
                    <td className="td whitespace-nowrap">{fmtDate(t.dueDate)}</td>
                    <td className="td">
                      <select value={t.status} onChange={(e) => moveTask(t.id, e.target.value)} className="input !py-1 !w-auto text-xs">
                        {TASK_COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                      </select>
                    </td>
                    {isAdmin && (
                      <td className="td text-right whitespace-nowrap">
                        <button onClick={() => setModal({ task: t })} className="icon-btn"><Pencil size={15} /></button>
                        <button onClick={() => remove(t)} className="icon-btn hover:!text-red-500"><Trash2 size={15} /></button>
                      </td>
                    )}
                  </tr>
                )
              })}
              {visible.length === 0 && <tr><td colSpan="7" className="td text-center text-slate-500 py-10">No tasks found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal.task ? 'Edit Task' : 'Create Task'} onClose={() => setModal(null)}>
          <TaskForm task={modal.task} staff={staff} onSave={save} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  )
}

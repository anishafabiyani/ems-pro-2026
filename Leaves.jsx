import React, { useState } from 'react'
import { Plus, Check, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import { LEAVE_TYPES, LEAVE_QUOTA } from '../utils/constants'
import { fmtDate, todayStr, daysBetween } from '../utils/helpers'

function ApplyForm({ onSave, onClose }) {
  const [f, setF] = useState({ type: 'Casual', from: todayStr(), to: todayStr(), reason: '' })
  const [err, setErr] = useState('')
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (f.to < f.from) return setErr('End date cannot be before start date')
    onSave(f)
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Leave type</label>
        <select name="type" className="input" value={f.type} onChange={set}>{LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">From</label><input required type="date" name="from" min={todayStr()} className="input" value={f.from} onChange={set} /></div>
        <div><label className="label">To</label><input required type="date" name="to" min={f.from} className="input" value={f.to} onChange={set} /></div>
      </div>
      <p className="text-xs text-slate-500">Total days: {f.to >= f.from ? daysBetween(f.from, f.to) : 0}</p>
      <div><label className="label">Reason</label><textarea required name="reason" rows="3" className="input" value={f.reason} onChange={set} /></div>
      {err && <p className="text-sm text-red-500">{err}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        <button className="btn-primary">Submit request</button>
      </div>
    </form>
  )
}

function EmployeeView() {
  const { user, leaves, applyLeave } = useApp()
  const [open, setOpen] = useState(false)
  const mine = leaves.filter((l) => l.empId === user.id)
  const used = (type) => mine.filter((l) => l.type === type && l.status === 'approved').reduce((s, l) => s + daysBetween(l.from, l.to), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold">My Leaves</h2><p className="text-sm text-slate-500">Apply and track your leave requests</p></div>
        <button onClick={() => setOpen(true)} className="btn-primary"><Plus size={16} /> Apply Leave</button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {LEAVE_TYPES.map((t) => (
          <div key={t} className="card p-5">
            <p className="text-sm text-slate-500">{t} leave</p>
            <p className="text-3xl font-bold mt-1">{LEAVE_QUOTA[t] - used(t)}<span className="text-base font-normal text-slate-400"> / {LEAVE_QUOTA[t]} days left</span></p>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-slate-200 dark:border-slate-800">
            <tr><th className="th">Type</th><th className="th">From</th><th className="th">To</th><th className="th">Days</th><th className="th">Reason</th><th className="th">Applied</th><th className="th">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {mine.map((l) => (
              <tr key={l.id}>
                <td className="td">{l.type}</td><td className="td whitespace-nowrap">{fmtDate(l.from)}</td><td className="td whitespace-nowrap">{fmtDate(l.to)}</td>
                <td className="td">{daysBetween(l.from, l.to)}</td><td className="td max-w-xs truncate">{l.reason}</td>
                <td className="td whitespace-nowrap">{fmtDate(l.appliedOn)}</td><td className="td"><Badge value={l.status} /></td>
              </tr>
            ))}
            {mine.length === 0 && <tr><td colSpan="7" className="td text-center text-slate-500 py-10">No leave requests yet</td></tr>}
          </tbody>
        </table>
      </div>

      {open && <Modal title="Apply for Leave" onClose={() => setOpen(false)}><ApplyForm onSave={(f) => { applyLeave(f); setOpen(false) }} onClose={() => setOpen(false)} /></Modal>}
    </div>
  )
}

function AdminView() {
  const { employees, leaves, setLeaveStatus } = useApp()
  const [tab, setTab] = useState('pending')
  const list = leaves.filter((l) => tab === 'all' || l.status === tab)
  const emp = (id) => employees.find((e) => e.id === id)

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold">Leave Requests</h2><p className="text-sm text-slate-500">Review and approve employee leaves</p></div>

      <div className="flex gap-2">
        {['pending', 'approved', 'rejected', 'all'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`btn !py-1.5 capitalize ${tab === t ? 'bg-indigo-600 text-white' : 'btn-ghost'}`}>
            {t} {t !== 'all' && <span className="opacity-70">({leaves.filter((l) => l.status === t).length})</span>}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-slate-200 dark:border-slate-800">
            <tr><th className="th">Employee</th><th className="th">Type</th><th className="th">Dates</th><th className="th">Days</th><th className="th">Reason</th><th className="th">Status</th><th className="th text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {list.map((l) => {
              const e = emp(l.empId)
              return (
                <tr key={l.id}>
                  <td className="td"><div className="flex items-center gap-3"><Avatar name={e?.name || '?'} color={e?.color} size="h-8 w-8 text-xs" />{e?.name}</div></td>
                  <td className="td">{l.type}</td>
                  <td className="td whitespace-nowrap">{fmtDate(l.from)} - {fmtDate(l.to)}</td>
                  <td className="td">{daysBetween(l.from, l.to)}</td>
                  <td className="td max-w-xs truncate">{l.reason}</td>
                  <td className="td"><Badge value={l.status} /></td>
                  <td className="td text-right whitespace-nowrap">
                    {l.status === 'pending' && (
                      <>
                        <button onClick={() => setLeaveStatus(l.id, 'approved')} className="btn-success !py-1 !px-2 mr-1"><Check size={14} /> Approve</button>
                        <button onClick={() => setLeaveStatus(l.id, 'rejected')} className="btn-danger !py-1 !px-2"><X size={14} /> Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              )
            })}
            {list.length === 0 && <tr><td colSpan="7" className="td text-center text-slate-500 py-10">Nothing here</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function Leaves() {
  const { user } = useApp()
  return user.role === 'admin' ? <AdminView /> : <EmployeeView />
}

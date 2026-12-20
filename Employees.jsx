import React, { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Download } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import { DEPARTMENTS } from '../utils/constants'
import { fmtDate, todayStr, downloadCSV } from '../utils/helpers'

function EmployeeForm({ emp, onSave, onClose, error }) {
  const [f, setF] = useState(
    emp
      ? { ...emp, password: '' }
      : { name: '', email: '', password: '', role: 'employee', department: DEPARTMENTS[0], designation: '', phone: '', salary: '', joinDate: todayStr(), status: 'active' }
  )
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value })
  const submit = (e) => { e.preventDefault(); onSave(f) }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label">Full name</label><input required name="name" className="input" value={f.name} onChange={set} /></div>
        <div><label className="label">Email</label><input required type="email" name="email" className="input" value={f.email} onChange={set} /></div>
        <div>
          <label className="label">Password {emp && '(leave blank to keep)'}</label>
          <input required={!emp} type="text" name="password" className="input" value={f.password} onChange={set} />
        </div>
        <div><label className="label">Phone</label><input name="phone" className="input" value={f.phone} onChange={set} /></div>
        <div>
          <label className="label">Department</label>
          <select name="department" className="input" value={f.department} onChange={set}>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div><label className="label">Designation</label><input required name="designation" className="input" value={f.designation} onChange={set} /></div>
        <div><label className="label">Salary (₹ / month)</label><input type="number" min="0" name="salary" className="input" value={f.salary} onChange={set} /></div>
        <div><label className="label">Joining date</label><input type="date" name="joinDate" className="input" value={f.joinDate} onChange={set} /></div>
        <div>
          <label className="label">Role</label>
          <select name="role" className="input" value={f.role} onChange={set}>
            <option value="employee">Employee</option><option value="admin">Admin</option>
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" className="input" value={f.status} onChange={set}>
            <option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        <button className="btn-primary">{emp ? 'Save changes' : 'Add employee'}</button>
      </div>
    </form>
  )
}

export default function Employees() {
  const { user, employees, tasks, addEmployee, updateEmployee, deleteEmployee } = useApp()
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('all')
  const [modal, setModal] = useState(null)
  const [error, setError] = useState('')

  const list = employees.filter(
    (e) =>
      (dept === 'all' || e.department === dept) &&
      (e.name + e.email + e.designation).toLowerCase().includes(search.toLowerCase())
  )

  const save = (f) => {
    let r
    if (modal.emp) {
      const patch = { ...f }
      if (!patch.password) delete patch.password
      r = updateEmployee(modal.emp.id, patch)
    } else r = addEmployee(f)
    if (r.ok) { setModal(null); setError('') } else setError(r.error)
  }
  const remove = (e) => window.confirm(`Remove ${e.name}? Their tasks, attendance and leaves will also be deleted.`) && deleteEmployee(e.id)
  const exportCSV = () =>
    downloadCSV('employees.csv', [
      ['Name', 'Email', 'Department', 'Designation', 'Phone', 'Salary', 'Joined', 'Status'],
      ...list.map((e) => [e.name, e.email, e.department, e.designation, e.phone, e.salary, e.joinDate, e.status]),
    ])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Employees</h2>
          <p className="text-sm text-slate-500">{employees.length} people in your organization</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-ghost"><Download size={16} /> Export CSV</button>
          <button onClick={() => { setError(''); setModal({ emp: null }) }} className="btn-primary"><Plus size={16} /> Add Employee</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name, email or designation..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input !w-auto" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="all">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="th">Employee</th><th className="th">Department</th><th className="th">Designation</th>
              <th className="th">Joined</th><th className="th">Salary</th><th className="th">Tasks</th>
              <th className="th">Status</th><th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {list.map((e) => {
              const mine = tasks.filter((t) => t.assignTo === e.id)
              return (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <Avatar name={e.name} color={e.color} />
                      <div>
                        <p className="font-medium">{e.name} {e.role === 'admin' && <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">ADMIN</span>}</p>
                        <p className="text-xs text-slate-500">{e.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">{e.department}</td>
                  <td className="td">{e.designation}</td>
                  <td className="td whitespace-nowrap">{fmtDate(e.joinDate)}</td>
                  <td className="td whitespace-nowrap">₹{Number(e.salary).toLocaleString('en-IN')}</td>
                  <td className="td">{mine.filter((t) => t.status === 'completed').length}/{mine.length}</td>
                  <td className="td"><Badge value={e.status} /></td>
                  <td className="td text-right whitespace-nowrap">
                    <button onClick={() => { setError(''); setModal({ emp: e }) }} className="icon-btn"><Pencil size={15} /></button>
                    {e.id !== user.id && <button onClick={() => remove(e)} className="icon-btn hover:!text-red-500"><Trash2 size={15} /></button>}
                  </td>
                </tr>
              )
            })}
            {list.length === 0 && <tr><td colSpan="8" className="td text-center text-slate-500 py-10">No employees found</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal wide title={modal.emp ? 'Edit Employee' : 'Add Employee'} onClose={() => setModal(null)}>
          <EmployeeForm emp={modal.emp} onSave={save} onClose={() => setModal(null)} error={error} />
        </Modal>
      )}
    </div>
  )
}

import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import { fmtDate } from '../utils/helpers'

export default function Profile() {
  const { user, updateEmployee, notify, resetData } = useApp()
  const [info, setInfo] = useState({ name: user.name, phone: user.phone || '' })
  const [pw, setPw] = useState({ current: '', next: '' })
  const [pwErr, setPwErr] = useState('')

  const saveInfo = (e) => { e.preventDefault(); updateEmployee(user.id, info) }
  const savePw = (e) => {
    e.preventDefault()
    if (pw.current !== user.password) return setPwErr('Current password is incorrect')
    if (pw.next.length < 6) return setPwErr('New password must be at least 6 characters')
    updateEmployee(user.id, { password: pw.next }, true)
    notify('Password changed')
    setPw({ current: '', next: '' }); setPwErr('')
  }

  const rows = [['Email', user.email], ['Department', user.department], ['Designation', user.designation], ['Role', user.role], ['Joined', fmtDate(user.joinDate)]]

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="card p-6 text-center h-fit">
        <div className="flex justify-center"><Avatar name={user.name} color={user.color} size="h-20 w-20 text-2xl" /></div>
        <h2 className="text-xl font-bold mt-3">{user.name}</h2>
        <p className="text-sm text-slate-500">{user.designation}</p>
        <dl className="mt-5 text-left text-sm divide-y divide-slate-200 dark:divide-slate-800">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between py-2"><dt className="text-slate-500">{k}</dt><dd className="font-medium capitalize-first break-all text-right">{v}</dd></div>
          ))}
        </dl>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <form onSubmit={saveInfo} className="card p-6 space-y-4">
          <h3 className="font-semibold">Personal Information</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Full name</label><input required className="input" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} /></div>
          </div>
          <button className="btn-primary">Save changes</button>
        </form>

        <form onSubmit={savePw} className="card p-6 space-y-4">
          <h3 className="font-semibold">Change Password</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Current password</label><input required type="password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
            <div><label className="label">New password</label><input required type="password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
          </div>
          {pwErr && <p className="text-sm text-red-500">{pwErr}</p>}
          <button className="btn-primary">Update password</button>
        </form>

        {user.role === 'admin' && (
          <div className="card p-6 flex items-center justify-between gap-4">
            <div><h3 className="font-semibold">Reset demo data</h3><p className="text-sm text-slate-500">Clears everything stored in this browser and restores sample data.</p></div>
            <button onClick={() => window.confirm('Reset all data?') && resetData()} className="btn-danger shrink-0">Reset</button>
          </div>
        )}
      </div>
    </div>
  )
}

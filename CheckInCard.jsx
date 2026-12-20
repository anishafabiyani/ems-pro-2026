import React, { useEffect, useState } from 'react'
import { LogIn, LogOut, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmtTime, hoursBetween } from '../utils/helpers'

export default function CheckInCard() {
  const { todayRecord, checkIn, checkOut } = useApp()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const done = todayRecord && todayRecord.checkOut

  return (
    <div className="card p-5 bg-gradient-to-br from-indigo-600 to-violet-700 !border-0 text-white">
      <div className="flex items-center gap-2 text-indigo-100 text-sm">
        <Clock size={16} /> {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>
      <p className="text-4xl font-bold mt-2 tabular-nums">{now.toLocaleTimeString('en-IN', { hour12: true })}</p>

      <div className="mt-4 text-sm text-indigo-100">
        {!todayRecord && 'You have not checked in yet today.'}
        {todayRecord && !done && `Checked in at ${fmtTime(todayRecord.checkIn)}`}
        {done && `Worked ${hoursBetween(todayRecord.checkIn, todayRecord.checkOut).toFixed(1)} h (${fmtTime(todayRecord.checkIn)} - ${fmtTime(todayRecord.checkOut)})`}
      </div>

      <div className="mt-4">
        {!todayRecord && (
          <button onClick={checkIn} className="btn bg-white text-indigo-700 hover:bg-indigo-50"><LogIn size={16} /> Check In</button>
        )}
        {todayRecord && !done && (
          <button onClick={checkOut} className="btn bg-white text-rose-600 hover:bg-rose-50"><LogOut size={16} /> Check Out</button>
        )}
        {done && <span className="inline-block rounded-lg bg-white/20 px-3 py-2 text-sm">Done for today ✔</span>}
      </div>
    </div>
  )
}

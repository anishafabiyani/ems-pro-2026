import React from 'react'

const amber = 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
const green = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
const red = 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'
const blue = 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
const gray = 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300'

const STYLES = {
  high: red, medium: amber, low: green,
  todo: blue, inprogress: amber, completed: green, failed: red,
  pending: amber, approved: green, rejected: red,
  active: green, inactive: gray,
  present: green, late: amber, absent: red, onleave: blue,
}
const LABELS = { todo: 'To Do', inprogress: 'In Progress', onleave: 'On Leave' }

export default function Badge({ value }) {
  const label = LABELS[value] || value.charAt(0).toUpperCase() + value.slice(1)
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STYLES[value] || gray}`}>{label}</span>
}

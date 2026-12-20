import React from 'react'
import { initials } from '../utils/helpers'

export default function Avatar({ name, color = 'bg-indigo-500', size = 'h-9 w-9 text-sm' }) {
  return (
    <div className={`${size} ${color} rounded-full text-white font-semibold flex items-center justify-center shrink-0`}>
      {initials(name)}
    </div>
  )
}

export const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Management']
export const CATEGORIES = ['Development', 'Design', 'Marketing', 'Sales', 'HR']
export const PRIORITIES = ['low', 'medium', 'high']
export const LEAVE_TYPES = ['Casual', 'Sick', 'Earned']
export const LEAVE_QUOTA = { Casual: 12, Sick: 10, Earned: 15 }
export const COLORS = ['bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-fuchsia-500', 'bg-teal-500']

export const TASK_COLUMNS = [
  { key: 'todo', label: 'To Do', color: '#3b82f6' },
  { key: 'inprogress', label: 'In Progress', color: '#f59e0b' },
  { key: 'completed', label: 'Completed', color: '#10b981' },
  { key: 'failed', label: 'Failed', color: '#ef4444' },
]
export const STATUS_LABEL = Object.fromEntries(TASK_COLUMNS.map((c) => [c.key, c.label]))

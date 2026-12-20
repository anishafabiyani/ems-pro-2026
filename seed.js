import { toDateStr, addDays, uid } from './helpers'
import { COLORS } from './constants'

export function seedData() {
  const now = new Date()
  const day = (n) => toDateStr(addDays(now, n))
  const at = (d, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60).toISOString()

  const rows = [
    ['e0', 'Admin User', 'admin@ems.com', 'admin123', 'admin', 'Management', 'HR Manager', '9876500000', 90000, -900],
    ['e1', 'Arjun Patil', 'arjun@ems.com', 'emp123', 'employee', 'Engineering', 'Frontend Developer', '9876500001', 55000, -400],
    ['e2', 'Riya Sharma', 'riya@ems.com', 'emp123', 'employee', 'Design', 'UI/UX Designer', '9876500002', 48000, -320],
    ['e3', 'Karan Mehta', 'karan@ems.com', 'emp123', 'employee', 'Engineering', 'Backend Developer', '9876500003', 62000, -610],
    ['e4', 'Sneha Joshi', 'sneha@ems.com', 'emp123', 'employee', 'Marketing', 'Marketing Executive', '9876500004', 42000, -200],
    ['e5', 'Rahul Verma', 'rahul@ems.com', 'emp123', 'employee', 'Sales', 'Sales Associate', '9876500005', 38000, -150],
    ['e6', 'Priya Nair', 'priya@ems.com', 'emp123', 'employee', 'HR', 'HR Executive', '9876500006', 45000, -500],
  ]
  const employees = rows.map(([id, name, email, password, role, department, designation, phone, salary, join], i) => ({
    id, name, email, password, role, department, designation, phone, salary,
    joinDate: day(join), status: 'active', color: COLORS[i % COLORS.length],
  }))

  const T = (assignTo, title, description, category, priority, due, status) => ({
    id: uid(), assignTo, title, description, category, priority, dueDate: day(due), status,
    createdAt: addDays(now, -5).toISOString(),
  })
  const tasks = [
    T('e1', 'Build employee dashboard UI', 'Create responsive dashboard with charts using React and Tailwind.', 'Development', 'high', 3, 'inprogress'),
    T('e1', 'Fix login validation bug', 'Show proper error messages on invalid credentials.', 'Development', 'medium', -1, 'todo'),
    T('e1', 'Integrate REST API', 'Connect the task module with backend endpoints.', 'Development', 'high', 7, 'todo'),
    T('e2', 'Design mobile app screens', 'Prepare Figma screens for the mobile version.', 'Design', 'high', 2, 'inprogress'),
    T('e2', 'Create brand style guide', 'Colors, typography and logo usage guidelines.', 'Design', 'low', 10, 'completed'),
    T('e3', 'Optimize database queries', 'Add indexes and reduce response time of the reports API.', 'Development', 'high', 4, 'inprogress'),
    T('e3', 'Write unit tests', 'Increase test coverage of the auth module to 80%.', 'Development', 'medium', 6, 'todo'),
    T('e3', 'Deploy to staging', 'Set up CI/CD pipeline for the staging environment.', 'Development', 'medium', -3, 'completed'),
    T('e4', 'Plan New Year campaign', 'Social media and email campaign calendar.', 'Marketing', 'medium', 8, 'todo'),
    T('e4', 'Write blog post', 'SEO blog on remote work productivity.', 'Marketing', 'low', 5, 'completed'),
    T('e5', 'Follow up with 20 leads', 'Call and email pending leads from last week.', 'Sales', 'high', 1, 'inprogress'),
    T('e5', 'Prepare monthly sales report', 'Compile numbers for the management review.', 'Sales', 'medium', -2, 'failed'),
    T('e6', 'Schedule interviews', 'Coordinate 5 candidate interviews for the frontend role.', 'HR', 'medium', 3, 'todo'),
    T('e6', 'Update leave policy document', 'Revise the policy as per new company guidelines.', 'HR', 'low', 12, 'completed'),
  ]

  const attendance = []
  employees.filter((e) => e.role === 'employee').forEach((e, idx) => {
    for (let i = 1; i <= 10; i++) {
      const d = addDays(now, -i)
      if (d.getDay() === 0 || d.getDay() === 6) continue
      if ((i + idx) % 6 === 0) continue
      attendance.push({
        id: uid(), empId: e.id, date: toDateStr(d),
        checkIn: at(d, 540 + ((i * 7 + idx * 11) % 80)),
        checkOut: at(d, 1070 + ((i * 13 + idx * 5) % 40)),
      })
    }
  })
  ;['e1', 'e2', 'e3', 'e4'].forEach((id, k) =>
    attendance.push({ id: uid(), empId: id, date: toDateStr(now), checkIn: at(now, 545 + k * 12), checkOut: null })
  )

  const L = (empId, type, from, to, reason, status, applied) => ({
    id: uid(), empId, type, from: day(from), to: day(to), reason, status, appliedOn: day(applied),
  })
  const leaves = [
    L('e1', 'Casual', 5, 6, 'Family function', 'pending', -1),
    L('e2', 'Earned', 14, 18, 'Vacation trip', 'pending', -2),
    L('e4', 'Sick', -6, -5, 'Fever and cold', 'approved', -7),
    L('e5', 'Casual', -12, -12, 'Personal work', 'rejected', -14),
    L('e6', 'Casual', 0, 0, 'Medical appointment', 'approved', -3),
  ]

  const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()
  const activity = [
    { id: uid(), text: 'Riya Sharma completed "Create brand style guide"', time: ago(3) },
    { id: uid(), text: 'Arjun Patil applied for Casual leave', time: ago(9) },
    { id: uid(), text: 'New task "Plan New Year campaign" assigned to Sneha Joshi', time: ago(26) },
    { id: uid(), text: 'Karan Mehta moved "Deploy to staging" to Completed', time: ago(50) },
  ]

  return { employees, tasks, attendance, leaves, activity }
}

# EMS Pro - Employee Management System

A full-featured, role-based Employee Management System built with **React, Vite and Tailwind CSS**.

## Features

**Admin**
- Analytics dashboard with charts (task status, attendance trend, tasks by category), top performers, activity feed
- Employee management: add, edit, delete, search, department filter, CSV export
- Task board (Kanban with drag and drop) and list view, priorities, due dates, assignment
- Daily attendance report for all employees
- Leave approval workflow (approve / reject)

**Employee**
- Personal dashboard with task stats, completion progress, upcoming deadlines
- Live check-in / check-out clock
- Update own task status (drag and drop or dropdown)
- Apply for leave, see leave balance and request history
- Profile and password change

**General**
- Role-based routing and protected routes
- Dark / light theme
- Fully responsive (mobile sidebar)
- Data persisted in localStorage

## Tech Stack
React 18, React Router v6, Context API, Tailwind CSS, Recharts, Lucide Icons, Vite

## Getting Started
```bash
npm install
npm run dev
```

## Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ems.com | admin123 |
| Employee | arjun@ems.com | emp123 |
| Employee | riya@ems.com | emp123 |

## Project Structure
```
src/
  components/   Layout, Modal, Badge, StatCard, CheckInCard, Avatar
  context/      AppContext (global state + all actions, localStorage persistence)
  pages/        Login, AdminDashboard, EmployeeDashboard, Employees, Tasks, Attendance, Leaves, Profile
  utils/        helpers, constants, seed data
```

## Deploy
Push to GitHub and import the repo on Vercel (framework: Vite). `vercel.json` handles client-side routing.

## Future Improvements
Node.js + Express + MongoDB backend, JWT authentication, payroll module, email notifications.

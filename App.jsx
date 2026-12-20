import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'
import Employees from './pages/Employees'
import Tasks from './pages/Tasks'
import Attendance from './pages/Attendance'
import Leaves from './pages/Leaves'
import Profile from './pages/Profile'

const Protected = ({ children }) => {
  const { user } = useApp()
  return user ? children : <Navigate to="/login" replace />
}
const AdminOnly = ({ children }) => {
  const { user } = useApp()
  return user.role === 'admin' ? children : <Navigate to="/" replace />
}
const Home = () => {
  const { user } = useApp()
  return user.role === 'admin' ? <AdminDashboard /> : <EmployeeDashboard />
}

export default function App() {
  const { user } = useApp()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Home />} />
        <Route path="employees" element={<AdminOnly><Employees /></AdminOnly>} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="leaves" element={<Leaves />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

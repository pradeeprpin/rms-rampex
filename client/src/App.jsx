import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/auth/Login'
import Dashboard from './pages/Dashboard'
import EngagementList from './pages/tms/EngagementList'
import EngagementForm from './pages/tms/EngagementForm'
import EngagementDetail from './pages/tms/EngagementDetail'
import InvoiceList from './pages/finance/InvoiceList'
import InvoiceForm from './pages/finance/InvoiceForm'
import Expenses from './pages/finance/Expenses'
import Cashbook from './pages/finance/Cashbook'
import ClientList from './pages/crm/ClientList'
import ClientForm from './pages/crm/ClientForm'
import ClientDetail from './pages/crm/ClientDetail'
import Pipeline from './pages/crm/Pipeline'
import EmployeeList from './pages/hr/EmployeeList'
import EmployeeForm from './pages/hr/EmployeeForm'
import EmployeeDetail from './pages/hr/EmployeeDetail'
import LeaveManagement from './pages/hr/LeaveManagement'
import Payroll from './pages/hr/Payroll'
import SkillMatrix from './pages/hr/SkillMatrix'
import TravelList from './pages/travel/TravelList'
import TravelForm from './pages/travel/TravelForm'

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen text-gray-400">Loading...</div>
  if (!user)   return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            {/* TMS */}
            <Route path="tms" element={<EngagementList />} />
            <Route path="tms/new" element={<PrivateRoute roles={['admin','hr']}><EngagementForm /></PrivateRoute>} />
            <Route path="tms/:id" element={<EngagementDetail />} />
            <Route path="tms/:id/edit" element={<PrivateRoute roles={['admin','hr']}><EngagementForm /></PrivateRoute>} />
            {/* Finance */}
            <Route path="finance/invoices" element={<PrivateRoute roles={['admin','finance']}><InvoiceList /></PrivateRoute>} />
            <Route path="finance/invoices/new" element={<PrivateRoute roles={['admin','finance']}><InvoiceForm /></PrivateRoute>} />
            <Route path="finance/invoices/:id/edit" element={<PrivateRoute roles={['admin','finance']}><InvoiceForm /></PrivateRoute>} />
            <Route path="finance/expenses" element={<PrivateRoute roles={['admin','finance']}><Expenses /></PrivateRoute>} />
            <Route path="finance/cashbook" element={<PrivateRoute roles={['admin','finance']}><Cashbook /></PrivateRoute>} />
            {/* CRM */}
            <Route path="crm" element={<ClientList />} />
            <Route path="crm/pipeline" element={<Pipeline />} />
            <Route path="crm/new" element={<PrivateRoute roles={['admin','bdm','hr']}><ClientForm /></PrivateRoute>} />
            <Route path="crm/:id" element={<ClientDetail />} />
            <Route path="crm/:id/edit" element={<PrivateRoute roles={['admin','bdm','hr']}><ClientForm /></PrivateRoute>} />
            {/* HR */}
            <Route path="hr" element={<PrivateRoute roles={['admin','hr','trainer']}><EmployeeList /></PrivateRoute>} />
            <Route path="hr/new" element={<PrivateRoute roles={['admin','hr']}><EmployeeForm /></PrivateRoute>} />
            <Route path="hr/:id" element={<PrivateRoute roles={['admin','hr','trainer']}><EmployeeDetail /></PrivateRoute>} />
            <Route path="hr/:id/edit" element={<PrivateRoute roles={['admin','hr']}><EmployeeForm /></PrivateRoute>} />
            <Route path="hr/leaves" element={<PrivateRoute roles={['admin','hr']}><LeaveManagement /></PrivateRoute>} />
            <Route path="hr/payroll" element={<PrivateRoute roles={['admin','hr','finance']}><Payroll /></PrivateRoute>} />
            <Route path="hr/skills" element={<SkillMatrix />} />
            {/* Travel */}
            <Route path="travel" element={<TravelList />} />
            <Route path="travel/new" element={<TravelForm />} />
            <Route path="travel/:id/edit" element={<TravelForm />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

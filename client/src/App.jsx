import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/auth/Login'
import Dashboard from './pages/Dashboard'

// TMS
import EngagementList   from './pages/tms/EngagementList'
import EngagementForm   from './pages/tms/EngagementForm'
import EngagementDetail from './pages/tms/EngagementDetail'

// Finance
import InvoiceList  from './pages/finance/InvoiceList'
import InvoiceForm  from './pages/finance/InvoiceForm'
import Expenses     from './pages/finance/Expenses'
import Cashbook     from './pages/finance/Cashbook'

// CRM
import ClientList   from './pages/crm/ClientList'
import ClientForm   from './pages/crm/ClientForm'
import ClientDetail from './pages/crm/ClientDetail'
import Pipeline     from './pages/crm/Pipeline'

// HR
import EmployeeList    from './pages/hr/EmployeeList'
import EmployeeForm    from './pages/hr/EmployeeForm'
import EmployeeDetail  from './pages/hr/EmployeeDetail'
import LeaveManagement from './pages/hr/LeaveManagement'
import Payroll         from './pages/hr/Payroll'
import SkillMatrix     from './pages/hr/SkillMatrix'

// Travel
import TravelList from './pages/travel/TravelList'
import TravelForm from './pages/travel/TravelForm'

// Admin - User Management
import UserManagement from './pages/admin/UserManagement'

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-surface-2">
      <div className="text-center">
        <div className="font-display font-black text-3xl text-brand mb-2">RMS</div>
        <div className="text-sm text-gray-400">Loading...</div>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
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

            {/* Dashboard — role-aware, everyone gets it */}
            <Route index element={<Dashboard />} />

            {/* TMS — admin, hr, finance, trainer */}
            <Route path="tms" element={
              <PrivateRoute roles={['admin','hr','finance','trainer']}>
                <EngagementList />
              </PrivateRoute>
            }/>
            <Route path="tms/new" element={
              <PrivateRoute roles={['admin','hr']}>
                <EngagementForm />
              </PrivateRoute>
            }/>
            <Route path="tms/:id" element={
              <PrivateRoute roles={['admin','hr','finance','trainer']}>
                <EngagementDetail />
              </PrivateRoute>
            }/>
            <Route path="tms/:id/edit" element={
              <PrivateRoute roles={['admin','hr']}>
                <EngagementForm />
              </PrivateRoute>
            }/>

            {/* Finance — admin, finance only */}
            <Route path="finance/invoices" element={
              <PrivateRoute roles={['admin','finance']}><InvoiceList /></PrivateRoute>
            }/>
            <Route path="finance/invoices/new" element={
              <PrivateRoute roles={['admin','finance']}><InvoiceForm /></PrivateRoute>
            }/>
            <Route path="finance/invoices/:id/edit" element={
              <PrivateRoute roles={['admin','finance']}><InvoiceForm /></PrivateRoute>
            }/>
            <Route path="finance/expenses" element={
              <PrivateRoute roles={['admin','finance']}><Expenses /></PrivateRoute>
            }/>
            <Route path="finance/cashbook" element={
              <PrivateRoute roles={['admin','finance']}><Cashbook /></PrivateRoute>
            }/>

            {/* CRM — admin, bdm, hr, finance */}
            <Route path="crm" element={
              <PrivateRoute roles={['admin','bdm','hr','finance']}><ClientList /></PrivateRoute>
            }/>
            <Route path="crm/pipeline" element={
              <PrivateRoute roles={['admin','bdm']}><Pipeline /></PrivateRoute>
            }/>
            <Route path="crm/new" element={
              <PrivateRoute roles={['admin','bdm','hr']}><ClientForm /></PrivateRoute>
            }/>
            <Route path="crm/:id" element={
              <PrivateRoute roles={['admin','bdm','hr','finance']}><ClientDetail /></PrivateRoute>
            }/>
            <Route path="crm/:id/edit" element={
              <PrivateRoute roles={['admin','bdm','hr']}><ClientForm /></PrivateRoute>
            }/>

            {/* HR — admin, hr full; trainer own profile only */}
            <Route path="hr" element={
              <PrivateRoute roles={['admin','hr','trainer']}><EmployeeList /></PrivateRoute>
            }/>
            <Route path="hr/new" element={
              <PrivateRoute roles={['admin','hr']}><EmployeeForm /></PrivateRoute>
            }/>
            <Route path="hr/skills" element={
              <PrivateRoute roles={['admin','hr','trainer']}><SkillMatrix /></PrivateRoute>
            }/>
            <Route path="hr/leaves" element={
              <PrivateRoute roles={['admin','hr']}><LeaveManagement /></PrivateRoute>
            }/>
            <Route path="hr/payroll" element={
              <PrivateRoute roles={['admin','hr','finance']}><Payroll /></PrivateRoute>
            }/>
            <Route path="hr/:id" element={
              <PrivateRoute roles={['admin','hr','trainer']}><EmployeeDetail /></PrivateRoute>
            }/>
            <Route path="hr/:id/edit" element={
              <PrivateRoute roles={['admin','hr']}><EmployeeForm /></PrivateRoute>
            }/>

            {/* Travel — admin, hr, finance, bdm; NOT trainer */}
            <Route path="travel" element={
              <PrivateRoute roles={['admin','hr','finance','bdm']}><TravelList /></PrivateRoute>
            }/>
            <Route path="travel/new" element={
              <PrivateRoute roles={['admin','hr','finance','bdm']}><TravelForm /></PrivateRoute>
            }/>
            <Route path="travel/:id/edit" element={
              <PrivateRoute roles={['admin','hr','finance','bdm']}><TravelForm /></PrivateRoute>
            }/>

            {/* Admin only — User Management */}
            <Route path="admin/users" element={
              <PrivateRoute roles={['admin']}><UserManagement /></PrivateRoute>
            }/>

          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

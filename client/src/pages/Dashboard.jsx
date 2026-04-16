import React from 'react'
import { useAuth } from '../context/AuthContext'
import AdminDashboard    from './dashboards/AdminDashboard'
import HRDashboard       from './dashboards/HRDashboard'
import FinanceDashboard  from './dashboards/FinanceDashboard'
import TrainerDashboard  from './dashboards/TrainerDashboard'
import BDMDashboard      from './dashboards/BDMDashboard'

export default function Dashboard() {
  const { user } = useAuth()
  switch (user?.role) {
    case 'admin':   return <AdminDashboard />
    case 'hr':      return <HRDashboard />
    case 'finance': return <FinanceDashboard />
    case 'trainer': return <TrainerDashboard />
    case 'bdm':     return <BDMDashboard />
    default:        return <div className="text-gray-400 p-8">Loading...</div>
  }
}

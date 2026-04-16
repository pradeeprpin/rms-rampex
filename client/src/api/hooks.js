import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from './axios'
import toast from 'react-hot-toast'

// Generic CRUD factory
function makeCRUD(key, path) {
  return {
    useList:   (params) => useQuery({ queryKey: [key, params], queryFn: () => api.get(path, { params }).then(r => r.data) }),
    useOne:    (id)     => useQuery({ queryKey: [key, id],     queryFn: () => api.get(`${path}/${id}`).then(r => r.data), enabled: !!id }),
    useCreate: () => {
      const qc = useQueryClient()
      return useMutation({ mutationFn: d => api.post(path, d).then(r => r.data),
        onSuccess: () => { qc.invalidateQueries([key]); toast.success('Created!') },
        onError: e => toast.error(e.response?.data?.message || 'Error') })
    },
    useUpdate: () => {
      const qc = useQueryClient()
      return useMutation({ mutationFn: ({ id, data }) => api.put(`${path}/${id}`, data).then(r => r.data),
        onSuccess: () => { qc.invalidateQueries([key]); toast.success('Updated!') },
        onError: e => toast.error(e.response?.data?.message || 'Error') })
    },
    useDelete: () => {
      const qc = useQueryClient()
      return useMutation({ mutationFn: id => api.delete(`${path}/${id}`).then(r => r.data),
        onSuccess: () => { qc.invalidateQueries([key]); toast.success('Deleted!') },
        onError: e => toast.error(e.response?.data?.message || 'Error') })
    }
  }
}

export const tmsAPI     = makeCRUD('engagements', '/tms')
export const clientAPI  = makeCRUD('clients',     '/crm')
export const employeeAPI   = makeCRUD('employees',   '/hr')
export const freelancerAPI = makeCRUD('freelancers', '/freelancers')
export const travelAPI  = makeCRUD('travels',     '/travel')

// TMS stats
export const useTmsStats = () => useQuery({ queryKey: ['tms-stats'], queryFn: () => api.get('/tms/stats/summary').then(r => r.data) })

// Finance
export const invoiceAPI  = makeCRUD('invoices',  '/finance/invoices')
export const expenseAPI  = makeCRUD('expenses',  '/finance/expenses')

export const useAccounts = () => useQuery({ queryKey: ['accounts'], queryFn: () => api.get('/finance/accounts').then(r => r.data) })
export const useAccountTxns = (id, params) => useQuery({ queryKey: ['txns', id, params], queryFn: () => api.get(`/finance/accounts/${id}/transactions`, { params }).then(r => r.data), enabled: !!id })
export const useFinanceSummary = () => useQuery({ queryKey: ['finance-summary'], queryFn: () => api.get('/finance/summary').then(r => r.data) })

export const useAddTransaction = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ accountId, data }) => api.post(`/finance/accounts/${accountId}/transactions`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['accounts']); qc.invalidateQueries(['txns']); toast.success('Transaction added!') },
    onError: e => toast.error(e.response?.data?.message || 'Error') })
}

// HR
export const useLeaves    = (params) => useQuery({ queryKey: ['leaves', params], queryFn: () => api.get('/hr/leaves/all', { params }).then(r => r.data) })
// Alias for clarity
export const useMyLeaves  = (params) => useLeaves(params)
export const usePayroll   = (params) => useQuery({ queryKey: ['payroll', params], queryFn: () => api.get('/hr/payroll/records', { params }).then(r => r.data) })
export const useLeavesList = (params) => useQuery({ queryKey: ['leaves-list', params], queryFn: () => api.get('/hr/leaves/all', { params }).then(r => r.data) })
export const useEmployeeSkills   = () => useQuery({ queryKey: ['emp-skills'],   queryFn: () => api.get('/hr/meta/skills').then(r => r.data) })
export const useFreelancerSkills = () => useQuery({ queryKey: ['fl-skills'],    queryFn: () => api.get('/freelancers/meta/skills').then(r => r.data) })
export const useSkills           = () => useQuery({ queryKey: ['all-skills'],   queryFn: async () => {
  const [a, b] = await Promise.all([api.get('/hr/meta/skills'), api.get('/freelancers/meta/skills')])
  return [...new Set([...a.data, ...b.data])]
}})

export const useFreelancerEngagements = (id) => useQuery({
  queryKey: ['fl-engagements', id],
  queryFn: () => api.get(`/freelancers/${id}/engagements`).then(r => r.data),
  enabled: !!id
})

export const useAddPerformance = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ empId, data }) => api.post(`/hr/${empId}/performance`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['employees']); toast.success('Review saved!') },
    onError: e => toast.error(e.response?.data?.message || 'Error')
  })
}

export const useUpdateLeave = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, status, remarks }) => api.patch(`/hr/leaves/${id}/status`, { status, remarks }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['leaves']); toast.success('Leave updated!') } })
}

// CRM
export const usePipeline = () => useQuery({ queryKey: ['pipeline'], queryFn: () => api.get('/crm/pipeline').then(r => r.data) })
export const useAddInteraction = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ clientId, data }) => api.post(`/crm/${clientId}/interactions`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('Interaction logged!') } })
}
export const useUpdateStage = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, stage }) => api.patch(`/crm/${id}/stage`, { stage }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['clients']); qc.invalidateQueries(['pipeline']); toast.success('Stage updated!') } })
}

// Travel
export const useUpdateTravelStatus = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, status }) => api.patch(`/travel/${id}/status`, { status }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['travels']); toast.success('Status updated!') } })
}

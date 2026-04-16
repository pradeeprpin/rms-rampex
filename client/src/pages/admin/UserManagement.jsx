import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import { PageHeader, Modal, FormField, Badge, formatDate, Avatar, Spinner } from '../../components/common'
import { Plus, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLES = ['admin','hr','finance','trainer','bdm']
const ROLE_LABELS = { admin:'Admin', hr:'HR Manager', finance:'Finance', trainer:'Trainer', bdm:'BDM' }

export default function UserManagement() {
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const qc = useQueryClient()
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  const { data: users, isLoading } = useQuery({
    queryKey: ['system-users'],
    queryFn: () => api.get('/auth/users').then(r => r.data)
  })

  const createUser = useMutation({
    mutationFn: data => api.post('/auth/register', data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['system-users']); toast.success('User created!'); reset(); setShowModal(false) },
    onError: e => toast.error(e.response?.data?.message || 'Error creating user')
  })

  const updateUser = useMutation({
    mutationFn: ({ id, data }) => api.put(`/auth/users/${id}`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['system-users']); toast.success('User updated!'); reset(); setEditing(null); setShowModal(false) },
    onError: e => toast.error(e.response?.data?.message || 'Error')
  })

  const openEdit = (user) => {
    setEditing(user)
    setValue('name',  user.name)
    setValue('email', user.email)
    setValue('role',  user.role)
    setValue('active', user.active)
    setShowModal(true)
  }

  const openNew = () => { setEditing(null); reset(); setShowModal(true) }

  const onSubmit = async data => {
    if (editing) {
      const payload = { name: data.name, role: data.role, active: data.active === 'true' || data.active === true }
      await updateUser.mutateAsync({ id: editing._id, data: payload })
    } else {
      await createUser.mutateAsync(data)
    }
  }

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Create and manage system login accounts"
        actions={
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={16}/> New User
          </button>
        }
      />

      <div className="card mb-4 p-4 bg-amber-50 border-amber-200 flex items-start gap-3">
        <ShieldCheck size={18} className="text-amber-600 mt-0.5 shrink-0" />
        <div className="text-sm text-amber-800">
          <strong>Admin only.</strong> Users created here get login access to RMS. Link them to an Employee record in HR to enable trainer/BDM features. Passwords must be changed after first login.
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">User</th>
                <th className="table-th">Email</th>
                <th className="table-th">Role</th>
                <th className="table-th">Status</th>
                <th className="table-th">Created</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u, i) => (
                <tr key={u._id} className="border-b border-gray-100 hover:bg-surface-2">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Avatar name={u.name} size={8} colorIndex={i} />
                      <span className="font-medium text-sm">{u.name}</span>
                    </div>
                  </td>
                  <td className="table-td text-sm text-gray-500 font-mono">{u.email}</td>
                  <td className="table-td">
                    <span className="badge badge-blue capitalize">{ROLE_LABELS[u.role] || u.role}</span>
                  </td>
                  <td className="table-td">
                    <Badge status={u.active ? 'active' : 'inactive'} />
                  </td>
                  <td className="table-td text-xs text-gray-400">{formatDate(u.createdAt)}</td>
                  <td className="table-td">
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => { setShowModal(false); setEditing(null); reset() }}
        title={editing ? `Edit User — ${editing.name}` : 'Create New User'}
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowModal(false); setEditing(null); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onSubmit)}
            disabled={createUser.isPending || updateUser.isPending}>
            {createUser.isPending || updateUser.isPending ? 'Saving...' : editing ? 'Update User' : 'Create User'}
          </button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Full Name *" error={errors.name?.message}>
            <input className="input" {...register('name', { required: 'Required' })} placeholder="Full name" />
          </FormField>
          {!editing && (
            <FormField label="Email *" error={errors.email?.message}>
              <input type="email" className="input" {...register('email', { required: 'Required' })} placeholder="user@rampex.in" />
            </FormField>
          )}
          {!editing && (
            <FormField label="Password *" error={errors.password?.message}>
              <input type="password" className="input" {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} placeholder="Min 6 characters" />
            </FormField>
          )}
          <FormField label="Role *">
            <select className="select" {...register('role', { required: 'Required' })}>
              <option value="">Select role...</option>
              {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </select>
          </FormField>
          {editing && (
            <FormField label="Status">
              <select className="select" {...register('active')}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </FormField>
          )}
          {!editing && (
            <p className="text-xs text-gray-400 bg-gray-50 rounded p-3">
              After creating, go to <strong>HR → Add Employee</strong> to create their employee profile and link it to this account for full feature access.
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}

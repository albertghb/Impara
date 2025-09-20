import { motion } from 'framer-motion'
import { Plus, Users, Edit, Trash2, Shield, ShieldCheck, ToggleLeft, ToggleRight, Mail, Calendar, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usersAPI } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { validateForm, commonRules, hasErrors, getFirstError } from '../lib/validation'
import toast from 'react-hot-toast'

interface UserData {
  id: string
  email: string
  username: string
  firstName?: string
  lastName?: string
  role: string
  isActive: boolean
  avatar?: string
  createdAt: string
  updatedAt: string
}

interface NewUser {
  email: string
  username: string
  password: string
  firstName?: string
  lastName?: string
  role: string
}

export const UsersPage = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingUser, setEditingUser] = useState<UserData | null>(null)
  const [formData, setFormData] = useState<NewUser>({
    email: '',
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'AUTHOR'
  })

  const roles = [
    { value: 'ADMIN', label: 'Administrator', description: 'Full system access' },
    { value: 'EDITOR', label: 'Editor', description: 'Can manage content and users' },
    { value: 'AUTHOR', label: 'Author', description: 'Can create and edit own content' }
  ]

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await usersAPI.getAll()
      setUsers(response.data.data?.users || [])
    } catch (error) {
      console.error('Failed to load users:', error)
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form data
    const validationRules: any = {
      email: commonRules.email,
      username: commonRules.username,
      role: { required: true }
    }

    // Add password validation for new users
    if (!editingUser) {
      validationRules.password = commonRules.password
    }

    const errors = validateForm(formData, validationRules)
    
    if (hasErrors(errors)) {
      const firstError = getFirstError(errors)
      toast.error(firstError || 'Please fix form errors')
      return
    }

    try {
      if (editingUser) {
        const updateData: any = {
          email: formData.email.trim(),
          username: formData.username.trim(),
          firstName: formData.firstName?.trim() || null,
          lastName: formData.lastName?.trim() || null,
          role: formData.role
        }
        
        // Only include password if it's provided
        if (formData.password.trim()) {
          updateData.password = formData.password
        }
        
        await usersAPI.update(editingUser.id, updateData)
        toast.success('User updated successfully')
      } else {
        const createData = {
          email: formData.email.trim(),
          username: formData.username.trim(),
          password: formData.password,
          firstName: formData.firstName?.trim() || null,
          lastName: formData.lastName?.trim() || null,
          role: formData.role
        }
        
        await usersAPI.create(createData)
        toast.success('User created successfully')
      }
      
      resetForm()
      loadUsers()
    } catch (error: any) {
      console.error('Failed to save user:', error)
      const message = error.response?.data?.message || 'Failed to save user'
      toast.error(message)
    }
  }

  const handleEdit = (user: UserData) => {
    setEditingUser(user)
    setFormData({
      email: user.email,
      username: user.username,
      password: '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: string, username: string) => {
    if (id === currentUser?.id) {
      toast.error('You cannot delete your own account')
      return
    }

    if (!confirm(`Are you sure you want to delete user "${username}"?`)) return
    
    try {
      await usersAPI.delete(id)
      toast.success('User deleted successfully')
      loadUsers()
    } catch (error) {
      console.error('Failed to delete user:', error)
      toast.error('Failed to delete user')
    }
  }

  const handleToggleActive = async (id: string) => {
    if (id === currentUser?.id) {
      toast.error('You cannot deactivate your own account')
      return
    }

    try {
      await usersAPI.toggleActive(id)
      toast.success('User status updated successfully')
      loadUsers()
    } catch (error) {
      console.error('Failed to toggle user status:', error)
      toast.error('Failed to update user status')
    }
  }

  const resetForm = () => {
    setFormData({
      email: '',
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      role: 'AUTHOR'
    })
    setShowAddForm(false)
    setEditingUser(null)
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return <ShieldCheck className="w-4 h-4 text-red-500" />
      case 'EDITOR': return <Shield className="w-4 h-4 text-blue-500" />
      default: return <User className="w-4 h-4 text-green-500" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-100 text-red-800'
      case 'EDITOR': return 'bg-blue-100 text-blue-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  // Only admins can manage users
  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="admin-card p-12 text-center"
        >
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground">
            You need administrator privileges to manage users.
          </p>
        </motion.div>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-3xl font-bold gradient-text">Users</h1>
        <button 
          onClick={() => setShowAddForm(true)}
          className="admin-button bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </button>
      </motion.div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="admin-card p-6"
        >
          <h2 className="text-xl font-semibold mb-4">
            {editingUser ? 'Edit User' : 'Add New User'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="admin-input w-full"
                  placeholder="user@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Username *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="admin-input w-full"
                  placeholder="username"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="admin-input w-full"
                  placeholder="First name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="admin-input w-full"
                  placeholder="Last name"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Password {!editingUser && '*'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="admin-input w-full"
                  placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                  required={!editingUser}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="admin-input w-full"
                >
                  {roles.map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label} - {role.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="admin-button bg-primary text-primary-foreground px-6 py-2 hover:bg-primary/90"
              >
                {editingUser ? 'Update' : 'Create'} User
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="admin-button bg-gray-600 text-white px-6 py-2 hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Users List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="admin-card p-6"
      >
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        ) : users.length > 0 ? (
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-start gap-4 p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full" />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground mb-1">
                        {user.firstName && user.lastName 
                          ? `${user.firstName} ${user.lastName}` 
                          : user.username}
                        {user.id === currentUser?.id && (
                          <span className="ml-2 text-xs text-blue-600">(You)</span>
                        )}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Mail className="w-3 h-3" />
                        <span>{user.email}</span>
                        <span>•</span>
                        <span>@{user.username}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Joined {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                        <span className={`px-2 py-1 rounded-full flex items-center gap-1 ${getRoleColor(user.role)}`}>
                          {getRoleIcon(user.role)}
                          {user.role}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${
                          user.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleActive(user.id)}
                        disabled={user.id === currentUser?.id}
                        className={`admin-button p-2 ${
                          user.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'
                        } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                        title={user.isActive ? 'Deactivate user' : 'Activate user'}
                      >
                        {user.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleEdit(user)}
                        className="admin-button bg-blue-600 text-white p-2 hover:bg-blue-700"
                        title="Edit user"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id, user.username)}
                        disabled={user.id === currentUser?.id}
                        className="admin-button bg-red-600 text-white p-2 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No users found</h3>
            <p className="text-muted-foreground mb-4">Add team members to manage your news platform.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="admin-button bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90"
            >
              Add User
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

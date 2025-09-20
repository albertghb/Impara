import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1120/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('admin_token')
      delete api.defaults.headers.common['Authorization']
      window.location.href = '/login'
      toast.error('Session expired. Please login again.')
    } else if (error.response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.')
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.')
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please try again.')
    } else if (!error.response) {
      toast.error('Network error. Please check your connection.')
    }
    
    return Promise.reject(error)
  }
)

// API endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
  refreshToken: () => api.post('/auth/refresh'),
}

export const articlesAPI = {
  getAll: (params?: any) => api.get('/articles', { params }),
  getById: (id: string) => api.get(`/articles/${id}`),
  create: (data: any) => api.post('/articles', data),
  update: (id: string, data: any) => api.put(`/articles/${id}`, data),
  delete: (id: string) => api.delete(`/articles/${id}`),
  like: (id: string) => api.post(`/articles/${id}/like`),
}

export const breakingNewsAPI = {
  getAll: (params?: any) => api.get('/breaking-news', { params }),
  getById: (id: string) => api.get(`/breaking-news/${id}`),
  create: (data: any) => api.post('/breaking-news', data),
  update: (id: string, data: any) => api.put(`/breaking-news/${id}`, data),
  delete: (id: string) => api.delete(`/breaking-news/${id}`),
  toggleActive: (id: string) => api.patch(`/breaking-news/${id}/toggle-active`),
  toggleTrending: (id: string) => api.patch(`/breaking-news/${id}/toggle-trending`),
}

export const usersAPI = {
  getAll: (params?: any) => api.get('/users', { params }),
  getById: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  toggleActive: (id: string) => api.patch(`/users/${id}/toggle-active`),
  resetPassword: (id: string, newPassword: string) =>
    api.patch(`/users/${id}/reset-password`, { newPassword }),
}

export const uploadAPI = {
  uploadImage: (file: File, type: string = 'article') => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('type', type)
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  uploadImages: (files: File[], type: string = 'article') => {
    const formData = new FormData()
    files.forEach(file => formData.append('images', file))
    formData.append('type', type)
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deleteImage: (url: string) => api.delete('/upload/image', { data: { url } }),
  getImageInfo: (url: string) => api.get('/upload/image/info', { params: { url } }),
  resizeImage: (url: string, width?: number, height?: number, quality?: number) =>
    api.post('/upload/image/resize', { url, width, height, quality }),
}

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getArticles: (params?: any) => api.get('/analytics/articles', { params }),
  getUsers: (params?: any) => api.get('/analytics/users', { params }),
  trackEvent: (event: string, data?: any) =>
    api.post('/analytics/track', { event, data }),
}

export const settingsAPI = {
  getAll: () => api.get('/settings'),
  get: (key: string) => api.get(`/settings/${key}`),
  update: (key: string, value: any, type?: string) =>
    api.put(`/settings/${key}`, { value, type }),
  delete: (key: string) => api.delete(`/settings/${key}`),
  bulkUpdate: (settings: any) => api.post('/settings/bulk', { settings }),
}

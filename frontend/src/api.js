import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: BASE_URL,
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth
export const login = (username, password) =>
  api.post('/api/auth/login', { username, password })

// Content
export const getAllContent = () => api.get('/api/content/all')
export const getSection = (section) => api.get(`/api/content/${section}`)
export const updateSection = (section, data) => api.put(`/api/content/${section}`, data)

// Profile
export const getProfile = () => api.get('/api/content/profile/get')
export const updateProfile = (data) => api.put('/api/content/profile/update', data)

// Upload
export const uploadPhoto = (file) => {
  const formData = new FormData()
  formData.append('photo', file)
  return api.post('/api/upload/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export default api

import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: '/api',
})

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const authStorage = localStorage.getItem('bridgedoc-auth')
    if (authStorage) {
      try {
        const { state } = JSON.parse(authStorage)
        if (state?.token) {
          config.headers.Authorization = `Bearer ${state.token}`
        }
      } catch (e) {
        console.error('Failed to parse auth token', e)
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add a response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Authentication token expired or invalid. Logging out...')
      useAuthStore.getState().logout()
      // Force reload to clear all in-memory states and redirect to login via App.jsx logic
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

export default api

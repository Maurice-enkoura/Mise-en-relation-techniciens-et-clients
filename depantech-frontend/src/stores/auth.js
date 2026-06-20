import { defineStore } from 'pinia'
import api from '../api/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
  }),
  actions: {
    async login(email, password) {
      try {
        const res = await api.post('/auth/login', { email, password })
        const { token, data: user } = res.data
        this.token = token
        this.user = user
        this.isAuthenticated = true
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Erreur' }
      }
    },

    async register(formData) {
      try {
        const res = await api.post('/auth/register', formData)
        const { token, data: user } = res.data
        this.token = token
        this.user = user
        this.isAuthenticated = true
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || "Erreur d'inscription" }
      }
    },

    logout() {
      this.token = null
      this.user = null
      this.isAuthenticated = false
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})
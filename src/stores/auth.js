import { defineStore } from 'pinia'

const USERS_KEY = 'privacyiq_users'
const SESSION_KEY = 'privacyiq_currentUser'

const ADMIN_USERNAME = 'admin01'
const ADMIN_PASSWORD = 'admin01'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: null, // { name, email }
    isAdmin: false,
    error: null,
  }),

  actions: {
    restoreSession() {
      const saved = localStorage.getItem(SESSION_KEY)
      if (!saved) return
      try {
        const parsed = JSON.parse(saved)
        this.currentUser = parsed.user ?? null
        this.isAdmin = !!parsed.isAdmin
      } catch (err) {
        console.warn('[auth store] Corrupted session data, clearing it.', err)
        localStorage.removeItem(SESSION_KEY)
      }
    },

    persistSession() {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ user: this.currentUser, isAdmin: this.isAdmin }))
    },

    clearError() {
      this.error = null
    },

    register(name, email, password) {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        this.error = 'An account with that email already exists.'
        return false
      }
      const newUser = { name, email, password }
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]))

      this.currentUser = { name, email }
      this.isAdmin = false
      this.persistSession()
      this.error = null
      return true
    },

    login(email, password) {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
      const match = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      )
      if (!match) {
        this.error = 'Incorrect email or password.'
        return false
      }
      this.currentUser = { name: match.name, email: match.email }
      this.isAdmin = false
      this.persistSession()
      this.error = null
      return true
    },

    loginAdmin(username, password) {
      if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        this.error = 'Invalid admin username or password.'
        return false
      }
      this.currentUser = { name: 'Administrator', email: ADMIN_USERNAME }
      this.isAdmin = true
      this.persistSession()
      this.error = null
      return true
    },

    logout() {
      localStorage.removeItem(SESSION_KEY)
      this.currentUser = null
      this.isAdmin = false
    },
  },
})
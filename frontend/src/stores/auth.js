import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as authApi from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user         = ref(null)
  const accessToken  = ref(localStorage.getItem('accessToken') || null)
  const refreshToken = ref(localStorage.getItem('refreshToken') || null)

  const isLoggedIn = computed(() => !!accessToken.value)
  const isAdmin    = computed(() => user.value?.role === 'admin')

  async function login(credentials) {
    const { data } = await authApi.login(credentials)
    accessToken.value  = data.data.accessToken
    refreshToken.value = data.data.refreshToken
    user.value         = data.data.user
    localStorage.setItem('accessToken',  data.data.accessToken)
    localStorage.setItem('refreshToken', data.data.refreshToken)
  }

  async function register(credentials) {
    const { data } = await authApi.register(credentials)
    accessToken.value  = data.data.accessToken
    refreshToken.value = data.data.refreshToken
    user.value         = data.data.user
    localStorage.setItem('accessToken',  data.data.accessToken)
    localStorage.setItem('refreshToken', data.data.refreshToken)
  }

  async function logout() {
    try { await authApi.logout(refreshToken.value) } catch {}
    user.value         = null
    accessToken.value  = null
    refreshToken.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  async function fetchMe() {
    if (!accessToken.value) return
    try {
      const { data } = await authApi.me()
      user.value = data.data
    } catch {
      user.value = null
    }
  }

  function setAccessToken(token) {
    accessToken.value = token
    localStorage.setItem('accessToken', token)
  }

  return { user, accessToken, refreshToken, isLoggedIn, isAdmin, login, register, logout, fetchMe, setAccessToken }
})

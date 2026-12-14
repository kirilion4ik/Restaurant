import { reactive } from 'vue'
import { api } from '../api.js'

export const auth = reactive({ user: null, ready: false })

export async function loadMe() {
  try {
    auth.user = await api('/auth/me')
  } catch {
    auth.user = null
  }
  auth.ready = true
}

export async function login(email, password) {
  auth.user = await api('/auth/login', { method: 'POST', body: { email, password } })
}

export async function register(form) {
  auth.user = await api('/auth/register', { method: 'POST', body: form })
}

export async function logout() {
  await api('/auth/logout', { method: 'POST', body: {} })
  auth.user = null
}

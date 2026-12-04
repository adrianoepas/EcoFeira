import axios from 'axios'
import { useAuthStore } from '@/store/auth.store'
import { mockAdapter } from './mockApi'

/** Modo demonstração: a API é simulada no navegador (usado no GitHub Pages). */
export const MODO_DEMO = import.meta.env.VITE_DEMO === 'true'

const urlApi = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

const api = axios.create({
  baseURL: `${urlApi}/api/v1`,
  // Servidores gratuitos "dormem"; a primeira chamada pode levar alguns segundos.
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
})

if (MODO_DEMO) {
  api.defaults.adapter = mockAdapter
}

// Envia o JWT em toda requisição.
api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token expirado/inválido: desloga e manda para o login.
api.interceptors.response.use(
  (r) => r,
  (error) => {
    const tinhaToken = !!useAuthStore.getState().token
    if (error.response?.status === 401 && tinhaToken) {
      useAuthStore.getState().logout()
      window.location.hash = '#/login'
    }
    return Promise.reject(error)
  },
)

export default api

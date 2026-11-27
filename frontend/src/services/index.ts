import api from './api'

export interface LoginPayload {
  email: string
  senha: string
}

export interface RegisterPayload {
  nome: string
  email: string
  senha: string
  role?: 'CONSUMIDOR' | 'PRODUTOR'
}

export const authService = {
  login: (data: LoginPayload) => api.post('/auth/login', data),
  register: (data: RegisterPayload) => api.post('/auth/register', data),
  meuPerfil: () => api.get('/usuarios/me'),
}

export const produtosService = {
  listar: (params?: { categoria?: string; cidade?: string }) =>
    api.get('/produtos', { params }),
  buscarPorId: (id: string) => api.get(`/produtos/${id}`),
  criar: (data: any) => api.post('/produtos', data),
  atualizar: (id: string, data: any) => api.put(`/produtos/${id}`, data),
}

export const pedidosService = {
  criar: (data: any) => api.post('/pedidos', data),
  listar: () => api.get('/pedidos'),
  buscarPorId: (id: string) => api.get(`/pedidos/${id}`),
}

export const produtoresService = {
  listar: (cidade?: string) => api.get('/produtores', { params: { cidade } }),
  buscarPorId: (id: string) => api.get(`/produtores/${id}`),
}

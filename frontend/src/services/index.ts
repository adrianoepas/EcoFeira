import api from './api'
import type {
  AuthResponse, Categoria, Pagamento, Pedido, Produto, ProdutoPayload, Produtor, ProdutorPayload, Role, Usuario,
} from '@/types'

export interface FiltroCatalogo {
  categoria?: Categoria
  cidade?: string
  busca?: string
}

export const authService = {
  login: (email: string, senha: string) =>
    api.post<AuthResponse>('/auth/login', { email, senha }).then((r) => r.data),
  register: (dados: { nome: string; email: string; senha: string; role: Role }) =>
    api.post<AuthResponse>('/auth/register', dados).then((r) => r.data),
  meuPerfil: () => api.get<Usuario>('/usuarios/me').then((r) => r.data),
}

export const produtosService = {
  listar: (filtro: FiltroCatalogo = {}) =>
    api.get<Produto[]>('/produtos', { params: limpar(filtro) }).then((r) => r.data),
  buscarPorId: (id: string) => api.get<Produto>(`/produtos/${id}`).then((r) => r.data),
  meus: () => api.get<Produto[]>('/produtos/meus').then((r) => r.data),
  criar: (dados: ProdutoPayload) => api.post<Produto>('/produtos', dados).then((r) => r.data),
  atualizar: (id: string, dados: ProdutoPayload) => api.put<Produto>(`/produtos/${id}`, dados).then((r) => r.data),
  remover: (id: string) => api.delete(`/produtos/${id}`),
}

export const produtoresService = {
  listar: (cidade?: string) => api.get<Produtor[]>('/produtores', { params: limpar({ cidade }) }).then((r) => r.data),
  buscarPorId: (id: string) => api.get<Produtor>(`/produtores/${id}`).then((r) => r.data),
  meuPerfil: () => api.get<Produtor>('/produtores/me').then((r) => r.data),
  criar: (dados: ProdutorPayload) => api.post<Produtor>('/produtores', dados).then((r) => r.data),
}

export const pedidosService = {
  criar: (dados: { enderecoEntrega: string; itens: { produtoId: string; quantidade: number }[] }) =>
    api.post<Pedido>('/pedidos', dados).then((r) => r.data),
  listar: () => api.get<Pedido[]>('/pedidos').then((r) => r.data),
  buscarPorId: (id: string) => api.get<Pedido>(`/pedidos/${id}`).then((r) => r.data),
  cancelar: (id: string) => api.post<Pedido>(`/pedidos/${id}/cancelar`).then((r) => r.data),
}

export const pagamentosService = {
  iniciar: (pedidoId: string, metodo: 'PIX' | 'CARTAO') =>
    api.post<Pagamento>(`/pagamentos/${pedidoId}/iniciar`, null, { params: { metodo } }).then((r) => r.data),
  confirmar: (pagamentoId: string) =>
    api.post<Pagamento>(`/pagamentos/${pagamentoId}/confirmar`).then((r) => r.data),
}

/** Remove filtros vazios para não mandar "?cidade=" na URL. */
function limpar<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== '')) as Partial<T>
}

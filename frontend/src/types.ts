export type Role = 'CONSUMIDOR' | 'PRODUTOR' | 'ADMIN'

export type Categoria =
  | 'FOLHAGENS' | 'FLORIFERAS' | 'ORQUIDEAS' | 'SUCULENTAS'
  | 'CACTOS' | 'ERVAS' | 'FRUTIFERAS' | 'OUTROS'

export type StatusPedido = 'PENDENTE' | 'CONFIRMADO' | 'EM_PREPARO' | 'EM_ENTREGA' | 'ENTREGUE' | 'CANCELADO'
export type StatusPagamento = 'PENDENTE' | 'APROVADO' | 'RECUSADO' | 'REEMBOLSADO'

export interface Usuario {
  id: string
  nome: string
  email: string
  role: Role
  criadoEm?: string
}

export interface AuthResponse {
  access_token: string
  usuario: Usuario
}

export interface ProdutorResumo {
  id: string
  nomeFantasia: string
  cidade: string
  estado: string
  latitude?: number | null
  longitude?: number | null
  certificacaoOrganica: boolean
}

export interface Produto {
  id: string
  nome: string
  descricao?: string | null
  preco: number
  unidade: string
  estoque: number
  categoria: Categoria
  imagem?: string | null
  luz?: string | null
  rega?: string | null
  criadoEm: string
  produtor: ProdutorResumo
}

export interface Produtor {
  id: string
  nomeFantasia: string
  descricao?: string | null
  cidade: string
  estado: string
  certificacaoOrganica: boolean
  numeroCertificacao?: string | null
  latitude?: number | null
  longitude?: number | null
  totalProdutos: number
  produtos: Produto[]
}

export interface ItemPedido {
  id: string
  quantidade: number
  precoUnit: number
  subtotal: number
  produto: { id: string; nome: string; unidade: string; imagem?: string | null }
}

export interface Pedido {
  id: string
  status: StatusPedido
  total: number
  enderecoEntrega: string
  criadoEm: string
  itens: ItemPedido[]
  pagamento: { id: string; status: StatusPagamento; metodoPagamento: string } | null
}

export interface Pagamento {
  pagamentoId: string
  pedidoId: string
  valor: number
  status: StatusPagamento
  metodoPagamento: string
  clientSecret: string
  mensagem: string
}

export interface ProdutoPayload {
  nome: string
  descricao?: string
  preco: number
  unidade: string
  estoque: number
  categoria: Categoria
  imagem?: string
  luz?: string
  rega?: string
}

export interface ProdutorPayload {
  nomeFantasia: string
  cpfCnpj: string
  certificacaoOrganica?: boolean
  numeroCertificacao?: string
  descricao?: string
  cidade: string
  estado: string
}

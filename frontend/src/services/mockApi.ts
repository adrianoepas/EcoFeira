/**
 * API simulada no navegador — usada só no "modo demonstração" (GitHub Pages),
 * onde não há servidor Java rodando. Reproduz as MESMAS rotas, regras e formatos
 * de resposta da API Spring Boot, gravando os dados no localStorage.
 */
import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import seed from '@/mock/dados-demo.json'
import type { Categoria, Pedido, Produto, Produtor, Role, StatusPagamento, StatusPedido } from '@/types'

const CHAVE = 'ecofeira-demo-db-plantas-v1'

interface UsuarioDb { id: string; nome: string; email: string; senha: string; role: Role; criadoEm: string }
interface ProdutorDb {
  id: string; usuarioId: string; nomeFantasia: string; cpfCnpj: string; certificacaoOrganica: boolean
  numeroCertificacao: string | null; descricao: string | null; cidade: string; estado: string
  latitude: number | null; longitude: number | null
}
interface ProdutoDb {
  id: string; produtorId: string; nome: string; descricao: string | null; preco: number; unidade: string
  estoque: number; categoria: Categoria; imagem: string | null; luz: string | null; rega: string | null
  ativo: boolean; criadoEm: string
}
interface PedidoDb {
  id: string; usuarioId: string; status: StatusPedido; total: number; enderecoEntrega: string; criadoEm: string
  itens: { id: string; produtoId: string; quantidade: number; precoUnit: number }[]
  pagamento: { id: string; status: StatusPagamento; metodoPagamento: string; stripePaymentId: string } | null
}
interface Db { usuarios: UsuarioDb[]; produtores: ProdutorDb[]; produtos: ProdutoDb[]; pedidos: PedidoDb[] }

class ErroApi extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

const uuid = () => crypto.randomUUID()
const agora = () => new Date().toISOString()
const centavos = (v: number) => Math.round(v * 100) / 100

// ---------- persistência ----------

function criarBanco(): Db {
  const db: Db = { usuarios: [], produtores: [], produtos: [], pedidos: [] }
  const base = Date.now()
  let ordem = 0
  const data = () => new Date(base - (ordem++) * 60000).toISOString()

  for (const u of seed.usuarios) {
    db.usuarios.push({ id: uuid(), nome: u.nome, email: u.email, senha: u.senha, role: u.role as Role, criadoEm: data() })
  }
  for (const p of seed.produtores) {
    const dono: UsuarioDb = {
      id: uuid(), nome: p.usuario.nome, email: p.usuario.email, senha: p.usuario.senha, role: 'PRODUTOR', criadoEm: data(),
    }
    db.usuarios.push(dono)
    const produtor: ProdutorDb = {
      id: uuid(), usuarioId: dono.id, nomeFantasia: p.nomeFantasia, cpfCnpj: p.cpfCnpj,
      certificacaoOrganica: p.certificacaoOrganica, numeroCertificacao: p.numeroCertificacao,
      descricao: p.descricao, cidade: p.cidade, estado: p.estado, latitude: p.latitude, longitude: p.longitude,
    }
    db.produtores.push(produtor)
    for (const pr of p.produtos) {
      db.produtos.push({
        id: uuid(), produtorId: produtor.id, nome: pr.nome, descricao: pr.descricao, preco: pr.preco,
        unidade: pr.unidade, estoque: pr.estoque, categoria: pr.categoria as Categoria, imagem: pr.imagem,
        luz: pr.luz, rega: pr.rega, ativo: true, criadoEm: data(),
      })
    }
  }
  return db
}

function carregar(): Db {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo) return JSON.parse(salvo) as Db
  } catch {
    /* localStorage indisponível: segue com banco novo em memória */
  }
  const db = criarBanco()
  salvar(db)
  return db
}

function salvar(db: Db) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(db))
  } catch {
    /* ignora: modo privado/sem storage */
  }
}

/** Restaura os dados iniciais da demonstração. */
export function reiniciarDemo() {
  try {
    localStorage.removeItem(CHAVE)
    localStorage.removeItem('ecofeira-auth')
    localStorage.removeItem('ecofeira-carrinho-v2')
  } catch {
    /* ignora */
  }
}

// ---------- mapeadores (mesmo formato dos DTOs Java) ----------

function produtorResumo(db: Db, id: string) {
  const p = db.produtores.find((x) => x.id === id)!
  return {
    id: p.id, nomeFantasia: p.nomeFantasia, cidade: p.cidade, estado: p.estado,
    latitude: p.latitude, longitude: p.longitude, certificacaoOrganica: p.certificacaoOrganica,
  }
}

function produtoDto(db: Db, p: ProdutoDb): Produto {
  return {
    id: p.id, nome: p.nome, descricao: p.descricao, preco: p.preco, unidade: p.unidade, estoque: p.estoque,
    categoria: p.categoria, imagem: p.imagem, luz: p.luz, rega: p.rega, criadoEm: p.criadoEm,
    produtor: produtorResumo(db, p.produtorId),
  }
}

function produtorDto(db: Db, p: ProdutorDb): Produtor {
  const produtos = db.produtos
    .filter((x) => x.produtorId === p.id && x.ativo)
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map((x) => produtoDto(db, x))
  return {
    id: p.id, nomeFantasia: p.nomeFantasia, descricao: p.descricao, cidade: p.cidade, estado: p.estado,
    certificacaoOrganica: p.certificacaoOrganica, numeroCertificacao: p.numeroCertificacao,
    latitude: p.latitude, longitude: p.longitude, totalProdutos: produtos.length, produtos,
  }
}

function pedidoDto(db: Db, p: PedidoDb): Pedido {
  return {
    id: p.id, status: p.status, total: p.total, enderecoEntrega: p.enderecoEntrega, criadoEm: p.criadoEm,
    itens: p.itens.map((i) => {
      const produto = db.produtos.find((x) => x.id === i.produtoId)!
      return {
        id: i.id, quantidade: i.quantidade, precoUnit: i.precoUnit, subtotal: centavos(i.precoUnit * i.quantidade),
        produto: { id: produto.id, nome: produto.nome, unidade: produto.unidade, imagem: produto.imagem },
      }
    }),
    pagamento: p.pagamento
      ? { id: p.pagamento.id, status: p.pagamento.status, metodoPagamento: p.pagamento.metodoPagamento }
      : null,
  }
}

const usuarioDto = (u: UsuarioDb) => ({ id: u.id, nome: u.nome, email: u.email, role: u.role, criadoEm: u.criadoEm })

const contem = (texto: string, filtro?: string) =>
  !filtro || texto.toLocaleLowerCase('pt-BR').includes(filtro.trim().toLocaleLowerCase('pt-BR'))

// ---------- autenticação ----------

const tokenPara = (u: UsuarioDb) => `demo.${u.id}`

function usuarioLogado(db: Db, config: InternalAxiosRequestConfig): UsuarioDb {
  const auth = String(config.headers?.Authorization ?? '')
  const id = auth.startsWith('Bearer demo.') ? auth.slice('Bearer demo.'.length) : ''
  const u = db.usuarios.find((x) => x.id === id)
  if (!u) throw new ErroApi(401, 'Faça login para continuar')
  return u
}

// ---------- rotas ----------

type Handler = (ctx: {
  db: Db; params: string[]; body: any; query: Record<string, string>; config: InternalAxiosRequestConfig
}) => unknown

const rotas: [string, RegExp, Handler, number?][] = [
  ['POST', /^\/auth\/login$/, ({ db, body }) => {
    const u = db.usuarios.find((x) => x.email.toLowerCase() === String(body.email ?? '').trim().toLowerCase())
    if (!u || u.senha !== body.senha) throw new ErroApi(401, 'Credenciais inválidas')
    return { access_token: tokenPara(u), usuario: usuarioDto(u) }
  }],
  ['POST', /^\/auth\/register$/, ({ db, body }) => {
    const email = String(body.email ?? '').trim().toLowerCase()
    if (!body.nome?.trim() || !email || String(body.senha ?? '').length < 6) {
      throw new ErroApi(400, 'Preencha nome, e-mail e senha (mínimo 6 caracteres)')
    }
    if (db.usuarios.some((x) => x.email === email)) throw new ErroApi(409, 'E-mail já cadastrado')
    const u: UsuarioDb = {
      id: uuid(), nome: body.nome.trim(), email, senha: body.senha,
      role: body.role === 'PRODUTOR' ? 'PRODUTOR' : 'CONSUMIDOR', criadoEm: agora(),
    }
    db.usuarios.push(u)
    return { access_token: tokenPara(u), usuario: usuarioDto(u) }
  }, 201],
  ['GET', /^\/usuarios\/me$/, ({ db, config }) => usuarioDto(usuarioLogado(db, config))],

  ['GET', /^\/produtos$/, ({ db, query }) =>
    db.produtos
      .filter((p) => p.ativo)
      .filter((p) => !query.categoria || p.categoria === query.categoria)
      .filter((p) => contem(db.produtores.find((x) => x.id === p.produtorId)!.cidade, query.cidade))
      .filter((p) => contem(p.nome, query.busca))
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
      .map((p) => produtoDto(db, p))],
  ['GET', /^\/produtos\/meus$/, ({ db, config }) => {
    const produtor = produtorDe(db, usuarioLogado(db, config))
    return produtorDto(db, produtor).produtos
  }],
  ['GET', /^\/produtos\/([^/]+)$/, ({ db, params }) => produtoDto(db, produtoAtivo(db, params[0]))],
  ['POST', /^\/produtos$/, ({ db, body, config }) => {
    const produtor = produtorDe(db, usuarioLogado(db, config))
    validarProduto(body)
    const p: ProdutoDb = {
      id: uuid(), produtorId: produtor.id, nome: body.nome.trim(), descricao: body.descricao || null,
      preco: centavos(Number(body.preco)), unidade: body.unidade.trim(), estoque: Number(body.estoque),
      categoria: body.categoria, imagem: body.imagem || null, luz: body.luz || null, rega: body.rega || null,
      ativo: true, criadoEm: agora(),
    }
    db.produtos.push(p)
    return produtoDto(db, p)
  }, 201],
  ['PUT', /^\/produtos\/([^/]+)$/, ({ db, params, body, config }) => {
    const p = produtoAtivo(db, params[0])
    garantirDono(db, p, usuarioLogado(db, config))
    validarProduto(body)
    Object.assign(p, {
      nome: body.nome.trim(), descricao: body.descricao || null, preco: centavos(Number(body.preco)),
      unidade: body.unidade.trim(), estoque: Number(body.estoque), categoria: body.categoria, imagem: body.imagem || null,
      luz: body.luz || null, rega: body.rega || null,
    })
    return produtoDto(db, p)
  }],
  ['DELETE', /^\/produtos\/([^/]+)$/, ({ db, params, config }) => {
    const p = produtoAtivo(db, params[0])
    garantirDono(db, p, usuarioLogado(db, config))
    p.ativo = false
    return ''
  }, 204],

  ['GET', /^\/produtores$/, ({ db, query }) =>
    db.produtores
      .filter((p) => contem(p.cidade, query.cidade))
      .sort((a, b) => a.nomeFantasia.localeCompare(b.nomeFantasia))
      .map((p) => produtorDto(db, p))],
  ['GET', /^\/produtores\/me$/, ({ db, config }) => {
    const u = usuarioLogado(db, config)
    const p = db.produtores.find((x) => x.usuarioId === u.id)
    if (!p) throw new ErroApi(404, 'Você ainda não tem perfil de produtor')
    return produtorDto(db, p)
  }],
  ['GET', /^\/produtores\/([^/]+)$/, ({ db, params }) => {
    const p = db.produtores.find((x) => x.id === params[0])
    if (!p) throw new ErroApi(404, 'Produtor não encontrado')
    return produtorDto(db, p)
  }],
  ['POST', /^\/produtores$/, ({ db, body, config }) => {
    const u = usuarioLogado(db, config)
    if (db.produtores.some((x) => x.usuarioId === u.id)) throw new ErroApi(409, 'Você já possui um perfil de produtor')
    if (db.produtores.some((x) => x.cpfCnpj === body.cpfCnpj)) throw new ErroApi(409, 'CPF/CNPJ já cadastrado')
    if (!body.nomeFantasia?.trim() || !body.cidade?.trim() || !/^[A-Za-z]{2}$/.test(body.estado ?? '')) {
      throw new ErroApi(400, 'Preencha nome fantasia, cidade e estado (sigla)')
    }
    const p: ProdutorDb = {
      id: uuid(), usuarioId: u.id, nomeFantasia: body.nomeFantasia.trim(), cpfCnpj: body.cpfCnpj,
      certificacaoOrganica: !!body.certificacaoOrganica, numeroCertificacao: body.numeroCertificacao || null,
      descricao: body.descricao || null, cidade: body.cidade.trim(), estado: body.estado.toUpperCase(),
      latitude: null, longitude: null,
    }
    db.produtores.push(p)
    if (u.role === 'CONSUMIDOR') u.role = 'PRODUTOR'
    return produtorDto(db, p)
  }, 201],

  ['POST', /^\/pedidos$/, ({ db, body, config }) => {
    const u = usuarioLogado(db, config)
    if (!Array.isArray(body.itens) || body.itens.length === 0) {
      throw new ErroApi(400, 'O pedido precisa ter pelo menos um item')
    }
    if (!body.enderecoEntrega?.trim()) throw new ErroApi(400, 'Informe o endereço de entrega')
    const agrupado = new Map<string, number>()
    for (const i of body.itens) agrupado.set(i.produtoId, (agrupado.get(i.produtoId) ?? 0) + Number(i.quantidade))
    // Valida tudo antes de baixar qualquer estoque (equivale à transação do Java).
    const linhas = [...agrupado].map(([id, qtd]) => {
      const p = db.produtos.find((x) => x.id === id && x.ativo)
      if (!p) throw new ErroApi(400, `Produto não disponível: ${id}`)
      if (qtd > p.estoque) throw new ErroApi(400, `Estoque insuficiente para ${p.nome}`)
      return { p, qtd }
    })
    const pedido: PedidoDb = {
      id: uuid(), usuarioId: u.id, status: 'PENDENTE', enderecoEntrega: body.enderecoEntrega.trim(), criadoEm: agora(),
      total: 0, pagamento: null,
      itens: linhas.map(({ p, qtd }) => {
        p.estoque -= qtd
        return { id: uuid(), produtoId: p.id, quantidade: qtd, precoUnit: p.preco }
      }),
    }
    pedido.total = centavos(pedido.itens.reduce((t, i) => t + i.precoUnit * i.quantidade, 0))
    db.pedidos.push(pedido)
    return pedidoDto(db, pedido)
  }, 201],
  ['GET', /^\/pedidos$/, ({ db, config }) => {
    const u = usuarioLogado(db, config)
    return db.pedidos
      .filter((p) => p.usuarioId === u.id)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
      .map((p) => pedidoDto(db, p))
  }],
  ['GET', /^\/pedidos\/([^/]+)$/, ({ db, params, config }) => pedidoDto(db, pedidoDoUsuario(db, params[0], config))],
  ['POST', /^\/pedidos\/([^/]+)\/cancelar$/, ({ db, params, config }) => {
    const p = pedidoDoUsuario(db, params[0], config)
    if (p.status !== 'PENDENTE') throw new ErroApi(400, 'Só é possível cancelar pedidos pendentes')
    for (const i of p.itens) db.produtos.find((x) => x.id === i.produtoId)!.estoque += i.quantidade
    p.status = 'CANCELADO'
    return pedidoDto(db, p)
  }],

  ['POST', /^\/pagamentos\/([^/]+)\/iniciar$/, ({ db, params, query, config }) => {
    const p = pedidoDoUsuario(db, params[0], config)
    if (p.status === 'CANCELADO') throw new ErroApi(400, 'Pedido cancelado não pode ser pago')
    p.pagamento ??= {
      id: uuid(), status: 'PENDENTE', metodoPagamento: query.metodo || 'PIX',
      stripePaymentId: `pi_demo_${uuid().replace(/-/g, '').slice(0, 16)}`,
    }
    return pagamentoDto(p, 'Pagamento iniciado (ambiente de demonstração)')
  }],
  ['POST', /^\/pagamentos\/([^/]+)\/confirmar$/, ({ db, params, config }) => {
    const u = usuarioLogado(db, config)
    const p = db.pedidos.find((x) => x.pagamento?.id === params[0] && x.usuarioId === u.id)
    if (!p || !p.pagamento) throw new ErroApi(404, 'Pagamento não encontrado')
    if (p.pagamento.status !== 'APROVADO') {
      p.pagamento.status = 'APROVADO'
      p.status = 'CONFIRMADO'
    }
    return pagamentoDto(p, 'Pagamento aprovado')
  }],
]

function pagamentoDto(p: PedidoDb, mensagem: string) {
  const pg = p.pagamento!
  return {
    pagamentoId: pg.id, pedidoId: p.id, valor: p.total, status: pg.status, metodoPagamento: pg.metodoPagamento,
    clientSecret: pg.stripePaymentId, mensagem,
  }
}

function produtoAtivo(db: Db, id: string) {
  const p = db.produtos.find((x) => x.id === id && x.ativo)
  if (!p) throw new ErroApi(404, 'Produto não encontrado')
  return p
}

function produtorDe(db: Db, u: UsuarioDb) {
  const p = db.produtores.find((x) => x.usuarioId === u.id)
  if (!p) throw new ErroApi(400, 'Cadastre seu perfil de produtor antes de anunciar produtos')
  return p
}

function garantirDono(db: Db, produto: ProdutoDb, u: UsuarioDb) {
  const dono = db.produtores.find((x) => x.id === produto.produtorId)?.usuarioId === u.id
  if (!dono && u.role !== 'ADMIN') throw new ErroApi(403, 'Você só pode alterar os seus próprios produtos')
}

function pedidoDoUsuario(db: Db, id: string, config: InternalAxiosRequestConfig) {
  const u = usuarioLogado(db, config)
  const p = db.pedidos.find((x) => x.id === id && x.usuarioId === u.id)
  if (!p) throw new ErroApi(404, 'Pedido não encontrado')
  return p
}

function validarProduto(b: any) {
  if (!b.nome?.trim()) throw new ErroApi(400, 'Informe o nome')
  if (!(Number(b.preco) > 0)) throw new ErroApi(400, 'Preço deve ser maior que zero')
  if (!b.unidade?.trim()) throw new ErroApi(400, 'Informe a unidade')
  if (!(Number(b.estoque) >= 0)) throw new ErroApi(400, 'Estoque não pode ser negativo')
  if (!b.categoria) throw new ErroApi(400, 'Informe a categoria')
}

// ---------- adaptador do axios ----------

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await esperar(180 + Math.random() * 220) // simula a latência da rede
  const metodo = (config.method ?? 'get').toUpperCase()
  const caminho = (config.url ?? '').split('?')[0]
  const query = Object.fromEntries(
    Object.entries((config.params ?? {}) as Record<string, unknown>).map(([k, v]) => [k, String(v)]),
  )
  const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : (config.data ?? {})

  const responder = (status: number, data: unknown): AxiosResponse => ({
    data, status, statusText: String(status), headers: new AxiosHeaders(), config,
  })

  for (const [m, re, handler, statusOk = 200] of rotas) {
    const match = m === metodo ? caminho.match(re) : null
    if (!match) continue
    const db = carregar()
    try {
      const data = handler({ db, params: match.slice(1), body, query, config })
      salvar(db)
      return responder(statusOk, data)
    } catch (e) {
      if (!(e instanceof ErroApi)) throw e
      const resposta = responder(e.status, { statusCode: e.status, message: e.message, path: `/api/v1${caminho}` })
      throw new AxiosError(e.message, String(e.status), config, null, resposta)
    }
  }
  const resposta = responder(404, { statusCode: 404, message: 'Rota não encontrada' })
  throw new AxiosError('Rota não encontrada', '404', config, null, resposta)
}

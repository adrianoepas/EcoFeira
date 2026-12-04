import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { ShoppingBasket, Trash2, MapPin, PartyPopper, ArrowRight } from 'lucide-react'
import { quantidadeCarrinho, totalCarrinho, useCarrinhoStore } from '@/store/carrinho.store'
import { useAuthStore } from '@/store/auth.store'
import { pedidosService } from '@/services'
import { codigoPedido, formatarPreco, mensagemErro } from '@/lib/formato'
import type { Pedido } from '@/types'
import ProdutoArte from '@/components/ProdutoArte'
import Quantidade from '@/components/Quantidade'
import Pagamento from '@/components/Pagamento'
import { EstadoVazio } from '@/components/Estados'

type Etapa = 'cesta' | 'pagamento' | 'concluido'

export default function CarrinhoPage() {
  const { itens, remover, alterarQuantidade, limpar } = useCarrinhoStore()
  const token = useAuthStore((s) => s.token)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [endereco, setEndereco] = useState('')
  const [etapa, setEtapa] = useState<Etapa>('cesta')
  const [pedido, setPedido] = useState<Pedido | null>(null)

  const checkout = useMutation({
    mutationFn: () => pedidosService.criar({
      enderecoEntrega: endereco,
      itens: itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
    }),
    onSuccess: (novo) => {
      setPedido(novo)
      limpar()
      setEtapa('pagamento')
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      queryClient.invalidateQueries({ queryKey: ['meus-pedidos'] })
    },
    onError: (err) => toast.error(mensagemErro(err)),
  })

  if (etapa === 'concluido' && pedido) {
    return (
      <div className="container-app py-16">
        <EstadoVazio
          icone={PartyPopper}
          titulo="Pedido confirmado!"
          texto={`O pedido ${codigoPedido(pedido.id)} foi pago e os viveiros já estão separando suas plantas.`}
          acao={<Link to="/meus-pedidos" className="btn-primary">Acompanhar pedido <ArrowRight className="h-4 w-4" /></Link>}
        />
      </div>
    )
  }

  if (etapa === 'pagamento' && pedido) {
    return (
      <div className="container-app max-w-lg py-12 animate-surgir">
        <p className="text-sm font-semibold text-primary-500">PASSO 2 DE 2</p>
        <h1 className="text-3xl font-semibold text-primary-950">Pagamento</h1>
        <div className="card mt-6 p-6">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-primary-900/60">Pedido {codigoPedido(pedido.id)}</span>
            <span className="font-display text-2xl font-semibold text-primary-800">{formatarPreco(pedido.total)}</span>
          </div>
          <ul className="mt-3 space-y-1 border-y border-primary-100 py-3 text-sm text-primary-900/70">
            {pedido.itens.map((i) => (
              <li key={i.id} className="flex justify-between"><span>{i.quantidade}× {i.produto.nome}</span><span>{formatarPreco(i.subtotal)}</span></li>
            ))}
          </ul>
          <div className="mt-5">
            <Pagamento pedidoId={pedido.id} total={pedido.total} onPago={() => {
              setEtapa('concluido')
              queryClient.invalidateQueries({ queryKey: ['meus-pedidos'] })
            }} />
          </div>
        </div>
        <button onClick={() => navigate('/meus-pedidos')} className="btn-ghost mt-4 w-full">Pagar depois</button>
      </div>
    )
  }

  if (itens.length === 0) {
    return (
      <div className="container-app py-16">
        <EstadoVazio
          icone={ShoppingBasket}
          titulo="Seu carrinho está vazio"
          texto="Que tal levar uma planta nova para casa?"
          acao={<Link to="/catalogo" className="btn-primary">Ver plantas</Link>}
        />
      </div>
    )
  }

  const total = totalCarrinho(itens)
  const podeFinalizar = endereco.trim().length >= 8

  return (
    <div className="container-app py-10">
      <p className="text-sm font-semibold text-primary-500">PASSO 1 DE 2</p>
      <h1 className="text-4xl font-semibold text-primary-950">Seu carrinho</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          {itens.map((item) => (
            <li key={item.produtoId} className="card flex items-center gap-4 p-3 sm:p-4 animate-surgir">
              <Link to={`/produto/${item.produtoId}`} className="group h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                <ProdutoArte nome={item.nome} imagem={item.imagem} />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-primary-950">{item.nome}</p>
                <p className="truncate text-xs text-primary-900/50">{item.produtorNome}</p>
                <p className="mt-1 text-sm text-primary-900/70">{formatarPreco(item.preco)} · {item.unidade}</p>
                <div className="mt-2 sm:hidden">
                  <Quantidade valor={item.quantidade} max={item.estoque} min={0}
                    onChange={(n) => alterarQuantidade(item.produtoId, n)} rotulo={`Quantidade de ${item.nome}`} />
                </div>
              </div>
              <div className="hidden sm:block">
                <Quantidade valor={item.quantidade} max={item.estoque} min={0}
                  onChange={(n) => alterarQuantidade(item.produtoId, n)} rotulo={`Quantidade de ${item.nome}`} />
              </div>
              <p className="w-24 text-right font-semibold text-primary-800">{formatarPreco(item.preco * item.quantidade)}</p>
              <button onClick={() => remover(item.produtoId)} className="grid h-9 w-9 place-items-center rounded-full text-primary-900/40 hover:bg-tomate-50 hover:text-tomate-600"
                aria-label={`Remover ${item.nome}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold text-primary-950">Resumo</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-primary-900/70">
              <dt>{quantidadeCarrinho(itens)} {quantidadeCarrinho(itens) === 1 ? 'planta' : 'plantas'}</dt><dd>{formatarPreco(total)}</dd>
            </div>
            <div className="flex justify-between text-primary-900/70">
              <dt>Entrega</dt><dd className="font-medium text-primary-600">Grátis</dd>
            </div>
            <div className="flex justify-between border-t border-primary-100 pt-3 text-lg font-semibold text-primary-950">
              <dt>Total</dt><dd className="font-display text-2xl">{formatarPreco(total)}</dd>
            </div>
          </dl>

          {token ? (
            <form className="mt-6" onSubmit={(e) => { e.preventDefault(); checkout.mutate() }}>
              <label htmlFor="endereco" className="label">Endereço de entrega</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-primary-900/40" aria-hidden="true" />
                <textarea id="endereco" rows={2} value={endereco} onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número, bairro, cidade - UF" className="input-field resize-none pl-10" required />
              </div>
              <button type="submit" disabled={!podeFinalizar || checkout.isPending} className="btn-primary mt-4 w-full py-3">
                {checkout.isPending ? 'Enviando pedido…' : 'Finalizar pedido'}
              </button>
            </form>
          ) : (
            <Link to="/login" state={{ de: '/carrinho' }} className="btn-primary mt-6 w-full py-3">
              Entrar para finalizar
            </Link>
          )}
        </aside>
      </div>
    </div>
  )
}

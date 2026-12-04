import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Package, MapPin, Check } from 'lucide-react'
import { pedidosService } from '@/services'
import { codigoPedido, formatarData, formatarPreco, mensagemErro } from '@/lib/formato'
import { STATUS_PEDIDO } from '@/lib/categorias'
import type { Pedido } from '@/types'
import Pagamento from '@/components/Pagamento'
import { EstadoVazio, ErroCarregar } from '@/components/Estados'

const ETAPAS = ['Pedido feito', 'Pago', 'Em preparo', 'A caminho', 'Entregue']

function LinhaDoTempo({ pedido }: { pedido: Pedido }) {
  const atual = STATUS_PEDIDO[pedido.status].passo
  if (atual < 0) return null
  return (
    <ol className="mt-5 flex items-center" aria-label="Andamento do pedido">
      {ETAPAS.map((rotulo, i) => {
        const feito = i <= atual
        return (
          <li key={rotulo} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
                feito ? 'bg-primary-600 text-white' : 'bg-creme-100 text-primary-900/40'}`}>
                {feito ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={`hidden whitespace-nowrap text-[11px] sm:block ${feito ? 'font-medium text-primary-800' : 'text-primary-900/40'}`}>{rotulo}</span>
            </div>
            {i < ETAPAS.length - 1 && (
              <span className={`mx-1 h-0.5 flex-1 rounded sm:mb-4 ${i < atual ? 'bg-primary-500' : 'bg-creme-200'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default function MeusPedidosPage() {
  const queryClient = useQueryClient()
  const [pagando, setPagando] = useState<string | null>(null)
  const { data: pedidos = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['meus-pedidos'],
    queryFn: pedidosService.listar,
  })

  const cancelar = useMutation({
    mutationFn: pedidosService.cancelar,
    onSuccess: () => {
      toast.info('Pedido cancelado e estoque devolvido ao viveiro.')
      queryClient.invalidateQueries({ queryKey: ['meus-pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
    },
    onError: (err) => toast.error(mensagemErro(err)),
  })

  return (
    <div className="container-app max-w-3xl py-10">
      <h1 className="text-4xl font-semibold text-primary-950">Meus pedidos</h1>

      <div className="mt-8 space-y-4">
        {isError && <ErroCarregar tentar={() => refetch()} />}
        {isLoading && Array.from({ length: 2 }).map((_, i) => <div key={i} className="card h-40 animate-pulse bg-creme-100" />)}
        {!isLoading && !isError && pedidos.length === 0 && (
          <EstadoVazio icone={Package} titulo="Nenhum pedido ainda" texto="Quando você comprar uma planta, o pedido aparece aqui."
            acao={<Link to="/catalogo" className="btn-primary">Começar a comprar</Link>} />
        )}

        {pedidos.map((p) => {
          const status = STATUS_PEDIDO[p.status]
          return (
            <article key={p.id} className="card p-5 sm:p-6 animate-surgir">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-primary-950">Pedido {codigoPedido(p.id)}</p>
                  <p className="text-sm text-primary-900/50">{formatarData(p.criadoEm)}</p>
                </div>
                <span className={`chip px-3 py-1 text-xs ${status.classe}`}>{status.rotulo}</span>
              </header>

              <LinhaDoTempo pedido={p} />

              <ul className="mt-5 space-y-1.5 text-sm">
                {p.itens.map((i) => (
                  <li key={i.id} className="flex justify-between text-primary-900/80">
                    <span><span className="font-semibold">{i.quantidade}×</span> {i.produto.nome}</span>
                    <span className="tabular-nums">{formatarPreco(i.subtotal)}</span>
                  </li>
                ))}
              </ul>

              <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary-100 pt-4">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-primary-900/60">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="truncate">{p.enderecoEntrega}</span>
                </span>
                <span className="font-display text-xl font-semibold text-primary-800">{formatarPreco(p.total)}</span>
              </footer>

              {p.status === 'PENDENTE' && (
                pagando === p.id ? (
                  <div className="mt-4 rounded-xl bg-creme-50 p-4">
                    <Pagamento pedidoId={p.id} total={p.total} onPago={() => {
                      setPagando(null)
                      queryClient.invalidateQueries({ queryKey: ['meus-pedidos'] })
                    }} />
                  </div>
                ) : (
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => setPagando(p.id)} className="btn-primary">Pagar agora</button>
                    <button onClick={() => cancelar.mutate(p.id)} disabled={cancelar.isPending} className="btn-danger">
                      Cancelar pedido
                    </button>
                  </div>
                )
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

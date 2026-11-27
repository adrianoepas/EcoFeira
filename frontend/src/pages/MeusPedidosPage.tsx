import { useQuery } from '@tanstack/react-query'
import { pedidosService } from '../services'
import { Package } from 'lucide-react'

const STATUS_LABELS: Record<string, string> = {
  PENDENTE: '⏳ Pendente',
  CONFIRMADO: '✅ Confirmado',
  EM_PREPARO: '🍳 Em Preparo',
  EM_ENTREGA: '🚚 Em Entrega',
  ENTREGUE: '📦 Entregue',
  CANCELADO: '❌ Cancelado',
}

export default function MeusPedidosPage() {
  const { data: pedidos = [], isLoading } = useQuery({
    queryKey: ['meus-pedidos'],
    queryFn: () => pedidosService.listar().then(r => r.data),
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Meus Pedidos</h1>

      {isLoading ? (
        <p className="text-gray-500" aria-live="polite">Carregando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-gray-500">Nenhum pedido ainda.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pedidos.map((p: any) => (
            <article key={p.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">Pedido #{p.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">{new Date(p.criadoEm).toLocaleDateString('pt-BR')}</p>
                </div>
                <span className="text-sm font-medium bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
                  {STATUS_LABELS[p.status] || p.status}
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                {p.itens.map((item: any) => (
                  <div key={item.id}>{item.quantidade}x {item.produto.nome}</div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between">
                <span className="text-sm text-gray-500">📍 {p.enderecoEntrega}</span>
                <span className="font-bold text-primary-700">R$ {Number(p.total).toFixed(2).replace('.', ',')}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

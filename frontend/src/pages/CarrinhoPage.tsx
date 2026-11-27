import { useCarrinhoStore } from '../store/carrinho.store'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CarrinhoPage() {
  const { itens, removerItem, atualizarQuantidade, total } = useCarrinhoStore()

  if (itens.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Carrinho vazio</h1>
        <p className="text-gray-500 mb-6">Adicione produtos do catálogo para continuar.</p>
        <Link to="/catalogo" className="btn-primary inline-block">Ver Catálogo</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Meu Carrinho</h1>
      <div className="space-y-3 mb-6">
        {itens.map((item) => (
          <div key={item.produtoId} className="card flex items-center gap-4">
            <div className="w-14 h-14 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
              {item.imagem ? (
                <img src={item.imagem} alt={item.nome} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">🌿</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{item.nome}</p>
              <p className="text-sm text-gray-500">R$ {item.preco.toFixed(2).replace('.', ',')} / {item.unidade}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => atualizarQuantidade(item.produtoId, item.quantidade - 1)} className="p-1 hover:bg-gray-100 rounded" aria-label="Diminuir">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-6 text-center font-medium">{item.quantidade}</span>
              <button onClick={() => atualizarQuantidade(item.produtoId, item.quantidade + 1)} className="p-1 hover:bg-gray-100 rounded" aria-label="Aumentar">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <p className="font-semibold text-primary-700 w-20 text-right">
              R$ {(item.preco * item.quantidade).toFixed(2).replace('.', ',')}
            </p>
            <button onClick={() => removerItem(item.produtoId)} className="text-red-500 hover:text-red-700 p-1" aria-label={`Remover ${item.nome}`}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex justify-between text-lg font-bold mb-4">
          <span>Total</span>
          <span className="text-primary-700">R$ {total().toFixed(2).replace('.', ',')}</span>
        </div>
        <Link to="/meus-pedidos" className="btn-primary w-full text-center block py-3">
          Finalizar Pedido
        </Link>
      </div>
    </div>
  )
}

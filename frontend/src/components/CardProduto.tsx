import { Link } from 'react-router-dom'
import { ShoppingCart, Leaf, MapPin } from 'lucide-react'
import { useCarrinhoStore } from '../store/carrinho.store'

interface CardProdutoProps {
  id: string
  nome: string
  preco: number
  unidade: string
  imagem?: string
  produtor: { nomeFantasia: string; cidade: string }
  categoria: string
  certificacaoOrganica?: boolean
}

export default function CardProduto({
  id, nome, preco, unidade, imagem, produtor, categoria, certificacaoOrganica,
}: CardProdutoProps) {
  const { adicionarItem } = useCarrinhoStore()

  const handleAdicionarCarrinho = (e: React.MouseEvent) => {
    e.preventDefault()
    adicionarItem({ produtoId: id, nome, preco, quantidade: 1, imagem, unidade })
  }

  return (
    <article className="card hover:shadow-md transition-shadow group">
      <Link to={`/produto/${id}`}>
        {/* Imagem */}
        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
          {imagem ? (
            <img src={imagem} alt={nome} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Leaf className="w-12 h-12 text-primary-300" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="flex gap-1 mb-2 flex-wrap">
          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
            {categoria}
          </span>
          {certificacaoOrganica && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
              🌿 Orgânico
            </span>
          )}
        </div>

        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{nome}</h3>

        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
          <MapPin className="w-3 h-3" aria-hidden="true" />
          <span>{produtor.nomeFantasia} · {produtor.cidade}</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-primary-700">
              R$ {preco.toFixed(2).replace('.', ',')}
            </span>
            <span className="text-xs text-gray-500 ml-1">/{unidade}</span>
          </div>
          <button
            onClick={handleAdicionarCarrinho}
            className="p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            aria-label={`Adicionar ${nome} ao carrinho`}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </Link>
    </article>
  )
}

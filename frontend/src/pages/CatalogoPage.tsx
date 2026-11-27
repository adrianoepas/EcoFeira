import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter } from 'lucide-react'
import CardProduto from '../components/CardProduto'
import { produtosService } from '../services'

const CATEGORIAS = ['', 'FRUTAS', 'VERDURAS', 'LEGUMES', 'GRAOS', 'LATICINIOS', 'OVOS', 'PROCESSADOS', 'BEBIDAS', 'OUTROS']

export default function CatalogoPage() {
  const [categoria, setCategoria] = useState('')
  const [cidade, setCidade] = useState('')
  const [busca, setBusca] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['produtos', categoria, cidade],
    queryFn: () => produtosService.listar({ categoria: categoria || undefined, cidade: cidade || undefined }).then(r => r.data),
  })

  const produtos = (data || []).filter((p: any) =>
    busca ? p.nome.toLowerCase().includes(busca.toLowerCase()) : true
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Catálogo de Produtos</h1>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        {/* Busca */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar produto..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="input-field pl-9"
            aria-label="Buscar produto"
          />
        </div>

        {/* Categoria */}
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="input-field sm:w-48"
          aria-label="Filtrar por categoria"
        >
          <option value="">Todas categorias</option>
          {CATEGORIAS.filter(Boolean).map((c) => (
            <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
          ))}
        </select>

        {/* Cidade */}
        <input
          type="text"
          placeholder="Cidade..."
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          className="input-field sm:w-40"
          aria-label="Filtrar por cidade"
        />
      </div>

      {/* Grid de produtos */}
      {isLoading ? (
        <div className="text-center py-16 text-gray-500" aria-live="polite">Carregando produtos...</div>
      ) : produtos.length === 0 ? (
        <div className="text-center py-16 text-gray-500" aria-live="polite">
          <Filter className="w-12 h-12 mx-auto mb-3 text-gray-300" aria-hidden="true" />
          <p>Nenhum produto encontrado.</p>
        </div>
      ) : (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          aria-label={`${produtos.length} produtos encontrados`}
        >
          {produtos.map((p: any) => (
            <CardProduto key={p.id} {...p} />
          ))}
        </div>
      )}
    </div>
  )
}

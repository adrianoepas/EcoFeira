import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, MapPin, SearchX, X } from 'lucide-react'
import { useState } from 'react'
import { produtosService } from '@/services'
import { CATEGORIAS } from '@/lib/categorias'
import { useDebounce } from '@/hooks/useDebounce'
import type { Categoria } from '@/types'
import CardProduto from '@/components/CardProduto'
import { EstadoVazio, ErroCarregar, GradeCarregando } from '@/components/Estados'

export default function CatalogoPage() {
  // Filtros ficam na URL: dá para compartilhar o link já filtrado.
  const [params, setParams] = useSearchParams()
  const categoria = (params.get('categoria') ?? '') as Categoria | ''
  const [busca, setBusca] = useState(params.get('busca') ?? '')
  const [cidade, setCidade] = useState(params.get('cidade') ?? '')
  const buscaAtrasada = useDebounce(busca)
  const cidadeAtrasada = useDebounce(cidade)

  const filtro = { categoria: categoria || undefined, busca: buscaAtrasada, cidade: cidadeAtrasada }
  const { data: produtos = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['produtos', filtro],
    queryFn: () => produtosService.listar(filtro),
    placeholderData: (anterior) => anterior,
  })

  const atualizar = (chave: string, valor: string) => {
    const novo = new URLSearchParams(params)
    if (valor) novo.set(chave, valor)
    else novo.delete(chave)
    setParams(novo, { replace: true })
  }

  const temFiltro = !!(categoria || busca || cidade)
  const limpar = () => {
    setBusca('')
    setCidade('')
    setParams({}, { replace: true })
  }

  return (
    <div className="container-app py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-semibold text-primary-950">Plantas</h1>
        <p className="mt-2 text-primary-900/60">Tudo o que os viveiros têm disponível agora, com entrega na sua casa.</p>
      </header>

      {/* Filtros */}
      <div className="sticky top-16 z-30 -mx-4 mb-8 border-b border-primary-100/60 bg-creme-50/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/80">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Buscar planta</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-900/40" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar costela-de-adão, orquídea, cacto…"
              value={busca}
              onChange={(e) => { setBusca(e.target.value); atualizar('busca', e.target.value) }}
              className="input-field pl-10"
            />
          </label>
          <label className="relative sm:w-56">
            <span className="sr-only">Filtrar por cidade</span>
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-900/40" aria-hidden="true" />
            <input
              type="text"
              placeholder="Cidade"
              value={cidade}
              onChange={(e) => { setCidade(e.target.value); atualizar('cidade', e.target.value) }}
              className="input-field pl-10"
            />
          </label>
        </div>
        <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrar por categoria">
          <button
            onClick={() => atualizar('categoria', '')}
            aria-pressed={!categoria}
            className={`chip shrink-0 px-3.5 py-1.5 text-sm ${!categoria ? 'bg-primary-700 text-white' : 'bg-white text-primary-900 ring-1 ring-primary-100 hover:bg-primary-50'}`}
          >
            Tudo
          </button>
          {CATEGORIAS.map((c) => (
            <button
              key={c.valor}
              onClick={() => atualizar('categoria', categoria === c.valor ? '' : c.valor)}
              aria-pressed={categoria === c.valor}
              className={`chip shrink-0 px-3.5 py-1.5 text-sm ${categoria === c.valor ? 'bg-primary-700 text-white' : 'bg-white text-primary-900 ring-1 ring-primary-100 hover:bg-primary-50'}`}
            >
              {c.rotulo}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-primary-900/60" aria-live="polite">
        <span>{isLoading ? 'Carregando…' : `${produtos.length} ${produtos.length === 1 ? 'planta' : 'plantas'}`}</span>
        {temFiltro && (
          <button onClick={limpar} className="inline-flex items-center gap-1 font-medium text-primary-700 hover:underline">
            <X className="h-3.5 w-3.5" /> Limpar filtros
          </button>
        )}
      </div>

      {isError ? (
        <ErroCarregar tentar={() => refetch()} />
      ) : isLoading ? (
        <GradeCarregando />
      ) : produtos.length === 0 ? (
        <EstadoVazio
          icone={SearchX}
          titulo="Nada por aqui"
          texto="Nenhuma planta com esses filtros. Tente outra categoria ou cidade."
          acao={<button onClick={limpar} className="btn-secondary">Limpar filtros</button>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {produtos.map((p) => <CardProduto key={p.id} produto={p} />)}
        </div>
      )}
    </div>
  )
}

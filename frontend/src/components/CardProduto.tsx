import { Link } from 'react-router-dom'
import { Plus, Check, Sun } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-toastify'
import type { Produto } from '@/types'
import { useCarrinhoStore } from '@/store/carrinho.store'
import { formatarPreco } from '@/lib/formato'
import ProdutoArte from './ProdutoArte'
import { Local, SeloOrganico } from './Selos'

export default function CardProduto({ produto }: { produto: Produto }) {
  const adicionar = useCarrinhoStore((s) => s.adicionar)
  const [adicionado, setAdicionado] = useState(false)
  const esgotado = produto.estoque === 0

  const handleAdicionar = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!adicionar(produto)) {
      toast.warn(`Só temos ${produto.estoque} unidades de ${produto.nome}`)
      return
    }
    setAdicionado(true)
    setTimeout(() => setAdicionado(false), 1200)
  }

  return (
    <article className="group animate-surgir">
      <Link
        to={`/produto/${produto.id}`}
        className="card flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-elevada"
      >
        <div className="relative aspect-[4/3]">
          <ProdutoArte nome={produto.nome} imagem={produto.imagem} />
          {produto.produtor.certificacaoOrganica && (
            <div className="absolute left-3 top-3"><SeloOrganico compacto /></div>
          )}
          {produto.estoque > 0 && produto.estoque <= 10 && (
            <span className="chip absolute right-3 top-3 bg-white/90 text-tomate-600">Últimas {produto.estoque}</span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-sans text-[15px] font-semibold leading-snug text-primary-950">{produto.nome}</h3>
          <p className="mt-0.5 truncate text-xs text-primary-900/60">
            {produto.produtor.nomeFantasia} · <Local cidade={produto.produtor.cidade} estado={produto.produtor.estado} />
          </p>
          {produto.luz && (
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary-900/60">
              <Sun className="h-3.5 w-3.5 text-mel-600" aria-hidden="true" /> {produto.luz}
            </p>
          )}

          <div className="mt-auto flex items-end justify-between pt-4">
            <p>
              <span className="font-display text-xl font-semibold text-primary-800">{formatarPreco(produto.preco)}</span>
              <span className="mt-0.5 block text-xs text-primary-900/50">{produto.unidade}</span>
            </p>
            <button
              onClick={handleAdicionar}
              disabled={esgotado}
              className={`grid h-10 w-10 place-items-center rounded-full text-white shadow-suave transition active:scale-90 disabled:bg-stone-300 ${
                adicionado ? 'bg-primary-500' : 'bg-primary-700 hover:bg-primary-800'}`}
              aria-label={esgotado ? `${produto.nome} esgotado` : `Adicionar ${produto.nome} ao carrinho`}
            >
              {adicionado ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Link>
    </article>
  )
}

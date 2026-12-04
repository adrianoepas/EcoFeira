import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { ArrowLeft, ShoppingBag, Store, Truck, PackageX, Sun, Droplets, Ruler } from 'lucide-react'
import { produtosService } from '@/services'
import { formatarPreco } from '@/lib/formato'
import { infoCategoria } from '@/lib/categorias'
import { useCarrinhoStore } from '@/store/carrinho.store'
import ProdutoArte from '@/components/ProdutoArte'
import Quantidade from '@/components/Quantidade'
import CardProduto from '@/components/CardProduto'
import { Local, SeloOrganico } from '@/components/Selos'
import { EstadoVazio } from '@/components/Estados'

export default function ProdutoPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const adicionar = useCarrinhoStore((s) => s.adicionar)
  const noCarrinho = useCarrinhoStore((s) => s.itens.find((i) => i.produtoId === id)?.quantidade ?? 0)
  const [qtd, setQtd] = useState(1)

  const { data: produto, isLoading, isError } = useQuery({
    queryKey: ['produto', id],
    queryFn: () => produtosService.buscarPorId(id),
  })
  const relacionados = useQuery({
    queryKey: ['produtos', { categoria: produto?.categoria }],
    queryFn: () => produtosService.listar({ categoria: produto!.categoria }),
    enabled: !!produto,
  })

  if (isLoading) {
    return (
      <div className="container-app grid gap-10 py-10 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-creme-100" />
        <div className="space-y-4">
          <div className="h-10 w-2/3 animate-pulse rounded bg-creme-100" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-creme-100" />
        </div>
      </div>
    )
  }

  if (isError || !produto) {
    return (
      <div className="container-app py-20">
        <EstadoVazio icone={PackageX} titulo="Planta não encontrada" texto="Ela pode ter saído do catálogo."
          acao={<Link to="/catalogo" className="btn-primary">Ver catálogo</Link>} />
      </div>
    )
  }

  const disponivel = produto.estoque - noCarrinho
  const handleAdicionar = (irParaCarrinho: boolean) => {
    if (!adicionar(produto, qtd)) {
      toast.warn(`Estoque disponível: ${produto.estoque} ${produto.unidade}`)
      return
    }
    toast.success(`${qtd}× ${produto.nome} no carrinho`)
    setQtd(1)
    if (irParaCarrinho) navigate('/carrinho')
  }
  const categoria = infoCategoria(produto.categoria)

  return (
    <div className="container-app py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost -ml-3 mb-4">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </button>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="group relative aspect-square overflow-hidden rounded-[2rem] shadow-suave">
          <ProdutoArte nome={produto.nome} imagem={produto.imagem} />
          {produto.produtor.certificacaoOrganica && <div className="absolute left-5 top-5"><SeloOrganico /></div>}
        </div>

        <div className="animate-surgir">
          <Link to={`/catalogo?categoria=${produto.categoria}`} className="chip bg-creme-100 text-primary-800 hover:bg-creme-200">
            {categoria.rotulo}
          </Link>
          <h1 className="mt-3 text-4xl font-semibold text-primary-950 sm:text-5xl">{produto.nome}</h1>
          <p className="mt-4 font-display text-4xl font-semibold text-primary-700">
            {formatarPreco(produto.preco)}
            <span className="ml-1 font-sans text-base font-normal text-primary-900/50">/ {produto.unidade}</span>
          </p>
          {produto.descricao && <p className="mt-5 text-lg leading-relaxed text-primary-900/70">{produto.descricao}</p>}

          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icone: Sun, rotulo: 'Luz', valor: produto.luz },
              { icone: Droplets, rotulo: 'Rega', valor: produto.rega },
              { icone: Ruler, rotulo: 'Tamanho', valor: produto.unidade },
            ].filter((c) => c.valor).map(({ icone: Icone, rotulo, valor }) => (
              <div key={rotulo} className="rounded-2xl bg-creme-100 p-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-primary-900/60">
                  <Icone className="h-3.5 w-3.5" aria-hidden="true" /> {rotulo}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-primary-950">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {disponivel > 0 ? (
              <>
                <Quantidade valor={qtd} max={disponivel} onChange={setQtd} rotulo="Quantidade" />
                <button onClick={() => handleAdicionar(false)} className="btn-primary px-6 py-3">
                  <ShoppingBag className="h-4 w-4" /> Adicionar · {formatarPreco(produto.preco * qtd)}
                </button>
                <button onClick={() => handleAdicionar(true)} className="btn-secondary px-6 py-3">Comprar agora</button>
              </>
            ) : (
              <p className="chip bg-stone-200 px-4 py-2 text-sm text-stone-600">
                {produto.estoque === 0 ? 'Esgotado' : 'Todo o estoque já está no seu carrinho'}
              </p>
            )}
          </div>
          <p className="mt-3 text-sm text-primary-900/50">
            {produto.estoque} {produto.estoque === 1 ? 'unidade disponível' : 'unidades disponíveis'}{noCarrinho > 0 && ` · ${noCarrinho} no seu carrinho`}
          </p>

          <Link to={`/produtor/${produto.produtor.id}`} className="card mt-8 flex items-center gap-4 p-4 transition hover:shadow-elevada">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-creme-100 text-primary-700">
              <Store className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-primary-900/50">Cultivada por</p>
              <p className="font-semibold text-primary-950">{produto.produtor.nomeFantasia}</p>
              <Local cidade={produto.produtor.cidade} estado={produto.produtor.estado} className="text-xs text-primary-900/60" />
            </div>
            <span className="ml-auto text-sm font-medium text-primary-700">Ver viveiro →</span>
          </Link>
          <p className="mt-4 flex items-center gap-2 text-sm text-primary-900/60">
            <Truck className="h-4 w-4" aria-hidden="true" /> Entrega combinada com o viveiro, planta já no vaso
          </p>
        </div>
      </div>

      {relacionados.data && relacionados.data.length > 1 && (
        <section className="mt-20" aria-labelledby="titulo-relacionados">
          <h2 id="titulo-relacionados" className="mb-6 text-2xl font-semibold text-primary-950">Combina com ela</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {relacionados.data.filter((p) => p.id !== produto.id).slice(0, 4).map((p) => <CardProduto key={p.id} produto={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}

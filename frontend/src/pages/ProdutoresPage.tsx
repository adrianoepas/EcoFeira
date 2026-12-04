import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { produtoresService } from '@/services'
import { Local, SeloOrganico } from '@/components/Selos'
import { ErroCarregar } from '@/components/Estados'

export default function ProdutoresPage() {
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['produtores'],
    queryFn: () => produtoresService.listar(),
  })

  return (
    <div className="container-app py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-semibold text-primary-950">Viveiros</h1>
        <p className="mt-2 max-w-2xl text-primary-900/60">
          Viveiros familiares e pequenos cultivos que vendem direto para você. Cada compra fortalece quem produz na região.
        </p>
      </header>

      {isError && <ErroCarregar tentar={() => refetch()} />}
      <div className="grid gap-5 md:grid-cols-2">
        {isLoading && Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-48 animate-pulse bg-creme-100" />)}
        {data.map((p) => (
          <Link key={p.id} to={`/produtor/${p.id}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-elevada animate-surgir">
            <div className="flex items-start gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary-700 font-display text-2xl font-semibold text-primary-100">
                {p.nomeFantasia.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold text-primary-950 group-hover:text-primary-700">{p.nomeFantasia}</h2>
                <Local cidade={p.cidade} estado={p.estado} className="text-sm text-primary-900/60" />
              </div>
              {p.certificacaoOrganica && <SeloOrganico compacto />}
            </div>
            {p.descricao && <p className="mt-4 line-clamp-2 text-sm text-primary-900/70">{p.descricao}</p>}
            <div className="mt-auto flex items-center justify-between pt-5">
              <div className="flex -space-x-2" aria-hidden="true">
                {p.produtos.slice(0, 5).map((pr) => (
                  <img key={pr.id} src={pr.imagem ?? ''} alt="" loading="lazy"
                    className="h-10 w-10 rounded-full bg-creme-100 object-cover ring-2 ring-white" />
                ))}
              </div>
              <span className="text-sm font-medium text-primary-700">{p.totalProdutos} plantas →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

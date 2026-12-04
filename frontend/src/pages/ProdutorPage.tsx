import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, Store } from 'lucide-react'
import { produtoresService } from '@/services'
import CardProduto from '@/components/CardProduto'
import { Local } from '@/components/Selos'
import { EstadoVazio, GradeCarregando } from '@/components/Estados'

export default function ProdutorPage() {
  const { id = '' } = useParams()
  const { data: produtor, isLoading, isError } = useQuery({
    queryKey: ['produtor', id],
    queryFn: () => produtoresService.buscarPorId(id),
  })

  if (isError) {
    return (
      <div className="container-app py-20">
        <EstadoVazio icone={Store} titulo="Viveiro não encontrado"
          acao={<Link to="/produtores" className="btn-primary">Ver viveiros</Link>} />
      </div>
    )
  }

  return (
    <div>
      <section className="bg-primary-800 text-white">
        <div className="container-app py-12">
          {isLoading || !produtor ? (
            <div className="h-24 animate-pulse rounded-2xl bg-primary-700" />
          ) : (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center animate-surgir">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-creme-100 font-display text-4xl font-semibold text-primary-800">
                {produtor.nomeFantasia.charAt(0)}
              </span>
              <div className="flex-1">
                <h1 className="text-4xl font-semibold">{produtor.nomeFantasia}</h1>
                <Local cidade={produtor.cidade} estado={produtor.estado} className="mt-1 text-primary-100/80" />
                {produtor.descricao && <p className="mt-3 max-w-2xl text-primary-100/80">{produtor.descricao}</p>}
              </div>
              {produtor.certificacaoOrganica && (
                <div className="rounded-2xl bg-primary-700 px-4 py-3 text-sm">
                  <p className="flex items-center gap-1.5 font-semibold"><BadgeCheck className="h-4 w-4" /> Cultivo orgânico certificado</p>
                  {produtor.numeroCertificacao && <p className="mt-0.5 text-primary-100/70">Nº {produtor.numeroCertificacao}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="container-app py-10">
        <h2 className="mb-6 text-2xl font-semibold text-primary-950">
          Plantas deste viveiro {produtor && <span className="text-primary-900/40">· {produtor.totalProdutos}</span>}
        </h2>
        {isLoading || !produtor ? (
          <GradeCarregando quantidade={4} />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {produtor.produtos.map((p) => <CardProduto key={p.id} produto={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, HeartHandshake, Truck, ShieldCheck, MapPin, Sprout, Sun, Droplets } from 'lucide-react'
import { produtosService, produtoresService } from '@/services'
import { CATEGORIAS, foto } from '@/lib/categorias'
import CardProduto from '@/components/CardProduto'
import { GradeCarregando } from '@/components/Estados'
import { Local, SeloOrganico } from '@/components/Selos'

const PASSOS = [
  { icone: MapPin, titulo: 'Escolha um viveiro perto', texto: 'Filtre por cidade e compre de quem cultiva na sua região.' },
  { icone: Sprout, titulo: 'Monte seu cantinho verde', texto: 'Folhagens, orquídeas, suculentas, ervas e mudas frutíferas.' },
  { icone: Truck, titulo: 'Receba no vaso', texto: 'A planta sai aclimatada do viveiro e chega pronta para a sua casa.' },
]

const VALORES = [
  { icone: HeartHandshake, titulo: 'Comércio justo', texto: 'O valor vai para o viveirista, sem intermediários.' },
  { icone: Sun, titulo: 'Guia de cuidados', texto: 'Cada planta vem com a luz e a rega ideais.' },
  { icone: ShieldCheck, titulo: 'Seguro e transparente', texto: 'Login com JWT, senhas criptografadas e dados protegidos (LGPD).' },
]

export default function HomePage() {
  const produtos = useQuery({ queryKey: ['produtos', {}], queryFn: () => produtosService.listar() })
  const produtores = useQuery({ queryKey: ['produtores'], queryFn: () => produtoresService.listar() })

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,theme(colors.primary.100),transparent_60%)]" />
        <div className="container-app grid items-center gap-12 py-12 md:grid-cols-[1fr_1.05fr] md:py-20">
          <div className="animate-surgir">
            <span className="chip bg-primary-100 text-primary-800">🌿 Viveiros locais do DF e entorno</span>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] text-primary-950 sm:text-5xl lg:text-6xl">
              Plantas de verdade, <em className="text-primary-600">direto do viveiro</em>.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-primary-900/70">
              Compre folhagens, orquídeas, suculentas e mudas de quem cultiva perto de você. Preço justo para quem planta e plantas mais saudáveis para quem cuida.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/catalogo" className="btn-primary px-7 py-3.5 text-base">
                Ver plantas <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/cadastro?perfil=PRODUTOR" className="btn-secondary px-7 py-3.5 text-base">
                Tenho um viveiro
              </Link>
            </div>
            <dl className="mt-10 flex gap-8">
              {[
                [produtores.data?.length ?? '–', 'viveiros'],
                [produtos.data?.length ?? '–', 'plantas'],
                ['0%', 'atravessador'],
              ].map(([n, r]) => (
                <div key={r}>
                  <dt className="sr-only">{r}</dt>
                  <dd className="font-display text-3xl font-semibold text-primary-800">{n}</dd>
                  <dd className="text-sm text-primary-900/60">{r}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Mosaico de fotos reais */}
          <div className="relative grid h-[26rem] grid-cols-5 grid-rows-6 gap-3 sm:h-[32rem]">
            <img src={foto('monstera')} alt="Folha de costela-de-adão" className="col-span-3 row-span-6 h-full w-full rounded-[2rem] object-cover shadow-elevada" />
            <img src={foto('cattleya')} alt="Orquídea Cattleya em flor" className="col-span-2 row-span-3 h-full w-full rounded-[2rem] object-cover shadow-suave" />
            <img src={foto('echeveria')} alt="Suculenta Echeveria" className="col-span-2 row-span-3 h-full w-full rounded-[2rem] object-cover shadow-suave" />
            <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-elevada sm:left-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-700"><Droplets className="h-5 w-5" /></span>
              <div>
                <p className="text-xs text-primary-900/60">Toda planta vem com</p>
                <p className="font-display text-lg font-semibold text-primary-800">guia de luz e rega</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="container-app mt-6" aria-labelledby="titulo-categorias">
        <h2 id="titulo-categorias" className="mb-5 text-2xl font-semibold text-primary-950">Encontre a sua</h2>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {CATEGORIAS.filter((c) => c.valor !== 'OUTROS').map((c) => (
            <Link
              key={c.valor}
              to={`/catalogo?categoria=${c.valor}`}
              className="group relative h-44 min-w-[9rem] snap-start overflow-hidden rounded-2xl shadow-suave"
            >
              <img src={c.foto} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-primary-950/85 via-primary-950/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3 text-white">
                <span className="block font-semibold">{c.rotulo}</span>
                <span className="block text-xs text-white/75">{c.descricao}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="container-app mt-16" aria-labelledby="titulo-destaques">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary-500">Recém-chegadas</p>
            <h2 id="titulo-destaques" className="text-3xl font-semibold text-primary-950">Novidades dos viveiros</h2>
          </div>
          <Link to="/catalogo" className="btn-ghost hidden sm:inline-flex">Ver tudo <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {produtos.isLoading ? (
          <GradeCarregando quantidade={4} />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {(produtos.data ?? []).slice(0, 8).map((p) => <CardProduto key={p.id} produto={p} />)}
          </div>
        )}
      </section>

      {/* COMO FUNCIONA */}
      <section className="container-app mt-20" aria-labelledby="titulo-como">
        <div className="grid overflow-hidden rounded-[2rem] bg-primary-800 text-white md:grid-cols-[1.2fr_1fr]">
          <div className="px-6 py-12 sm:px-12">
            <h2 id="titulo-como" className="text-3xl font-semibold">Como funciona</h2>
            <ol className="mt-8 space-y-7">
              {PASSOS.map(({ icone: Icone, titulo, texto }, i) => (
                <li key={titulo} className="flex gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-700 text-primary-100">
                    <Icone className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-primary-300">PASSO {i + 1}</p>
                    <p className="mt-0.5 text-lg font-semibold">{titulo}</p>
                    <p className="mt-1 text-sm text-primary-100/70">{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <img src={foto('viveiro')} alt="Estufa de viveiro com mudas em vasos" loading="lazy" className="h-64 w-full object-cover md:h-full" />
        </div>
      </section>

      {/* VIVEIROS */}
      <section className="container-app mt-20" aria-labelledby="titulo-produtores">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary-500">Quem cultiva</p>
            <h2 id="titulo-produtores" className="text-3xl font-semibold text-primary-950">Conheça os viveiros</h2>
          </div>
          <Link to="/produtores" className="btn-ghost hidden sm:inline-flex">Todos <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(produtores.data ?? []).slice(0, 4).map((p) => (
            <Link key={p.id} to={`/produtor/${p.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-elevada">
              <div className="grid h-28 grid-cols-3 gap-0.5 bg-creme-100">
                {p.produtos.slice(0, 3).map((pr) => (
                  <img key={pr.id} src={pr.imagem ?? ''} alt="" loading="lazy" className="h-full w-full object-cover" />
                ))}
              </div>
              <div className="p-5">
                <p className="font-semibold text-primary-950 group-hover:text-primary-700">{p.nomeFantasia}</p>
                <Local cidade={p.cidade} estado={p.estado} className="mt-1 text-xs text-primary-900/60" />
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-primary-900/60">{p.totalProdutos} plantas</span>
                  {p.certificacaoOrganica && <SeloOrganico compacto />}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* VALORES */}
      <section className="container-app mt-20 grid gap-6 md:grid-cols-3" aria-label="Nossos valores">
        {VALORES.map(({ icone: Icone, titulo, texto }) => (
          <div key={titulo} className="flex gap-4">
            <Icone className="h-6 w-6 shrink-0 text-primary-600" aria-hidden="true" />
            <div>
              <p className="font-semibold text-primary-950">{titulo}</p>
              <p className="mt-1 text-sm text-primary-900/60">{texto}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}

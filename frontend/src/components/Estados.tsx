import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function EstadoVazio({ icone: Icone, titulo, texto, acao }: {
  icone: LucideIcon; titulo: string; texto?: string; acao?: ReactNode
}) {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center animate-surgir">
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary-50 text-primary-600">
        <Icone className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 className="text-xl font-semibold text-primary-950">{titulo}</h2>
      {texto && <p className="mt-1.5 text-sm text-primary-900/60">{texto}</p>}
      {acao && <div className="mt-6">{acao}</div>}
    </div>
  )
}

export function GradeCarregando({ quantidade = 8 }: { quantidade?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="aspect-[4/3] animate-pulse bg-creme-100" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-creme-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-creme-100" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-creme-100 pt-4" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErroCarregar({ tentar }: { tentar: () => void }) {
  return (
    <div className="card mx-auto max-w-md p-8 text-center" role="alert">
      <p className="font-semibold text-primary-950">Não foi possível falar com o servidor.</p>
      <p className="mt-1 text-sm text-primary-900/60">Verifique se a API Java está no ar e tente de novo.</p>
      <button onClick={tentar} className="btn-secondary mt-5">Tentar novamente</button>
    </div>
  )
}

import { BadgeCheck, MapPin } from 'lucide-react'

export function SeloOrganico({ compacto = false }: { compacto?: boolean }) {
  return (
    <span className="chip bg-primary-700 text-primary-50" title="Viveiro com certificação de cultivo orgânico">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
      {compacto ? 'Orgânico' : 'Cultivo orgânico'}
    </span>
  )
}

export function Local({ cidade, estado, className = '' }: { cidade: string; estado: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {cidade} · {estado}
    </span>
  )
}

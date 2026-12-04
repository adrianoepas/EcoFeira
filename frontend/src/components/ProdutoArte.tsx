import { useState } from 'react'
import { Sprout } from 'lucide-react'

interface Props {
  nome: string
  imagem?: string | null
  className?: string
}

/** Foto da planta. Sem foto (ou se a imagem falhar), mostra um fundo neutro com ícone. */
export default function ProdutoArte({ nome, imagem, className = '' }: Props) {
  const [falhou, setFalhou] = useState(false)

  if (imagem && !falhou) {
    return (
      <img
        src={imagem}
        alt={nome}
        loading="lazy"
        decoding="async"
        onError={() => setFalhou(true)}
        className={`h-full w-full bg-creme-100 object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
      />
    )
  }
  return (
    <div className={`grid h-full w-full place-items-center bg-gradient-to-br from-primary-50 to-creme-100 ${className}`} role="img" aria-label={nome}>
      <Sprout className="h-1/4 w-1/4 text-primary-300" aria-hidden="true" />
    </div>
  )
}

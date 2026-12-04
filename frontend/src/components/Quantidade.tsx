import { Minus, Plus } from 'lucide-react'

interface Props {
  valor: number
  max: number
  onChange: (n: number) => void
  rotulo: string
  min?: number
}

export default function Quantidade({ valor, max, onChange, rotulo, min = 1 }: Props) {
  return (
    <div className="inline-flex items-center rounded-full border border-primary-100 bg-white p-1" role="group" aria-label={rotulo}>
      <button
        type="button"
        onClick={() => onChange(valor - 1)}
        disabled={valor <= min}
        className="grid h-8 w-8 place-items-center rounded-full text-primary-800 hover:bg-primary-50 disabled:opacity-40"
        aria-label="Diminuir quantidade"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{valor}</span>
      <button
        type="button"
        onClick={() => onChange(valor + 1)}
        disabled={valor >= max}
        className="grid h-8 w-8 place-items-center rounded-full text-primary-800 hover:bg-primary-50 disabled:opacity-40"
        aria-label="Aumentar quantidade"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

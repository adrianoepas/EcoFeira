import { useState } from 'react'
import { QrCode, CreditCard, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { pagamentosService } from '@/services'
import { formatarPreco, mensagemErro } from '@/lib/formato'

/** Escolha do método e pagamento simulado (iniciar → confirmar). */
export default function Pagamento({ pedidoId, total, onPago }: {
  pedidoId: string; total: number; onPago: () => void
}) {
  const [metodo, setMetodo] = useState<'PIX' | 'CARTAO'>('PIX')
  const [pagando, setPagando] = useState(false)

  const pagar = async () => {
    setPagando(true)
    try {
      const pagamento = await pagamentosService.iniciar(pedidoId, metodo)
      await new Promise((r) => setTimeout(r, 700)) // simula o tempo do banco/gateway
      await pagamentosService.confirmar(pagamento.pagamentoId)
      toast.success('Pagamento aprovado! O viveiro já foi avisado.')
      onPago()
    } catch (err) {
      toast.error(mensagemErro(err))
    } finally {
      setPagando(false)
    }
  }

  const opcoes = [
    { valor: 'PIX', rotulo: 'PIX', texto: 'Aprovação na hora', icone: QrCode },
    { valor: 'CARTAO', rotulo: 'Cartão', texto: 'Crédito ou débito', icone: CreditCard },
  ] as const

  return (
    <div>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Forma de pagamento">
        {opcoes.map(({ valor, rotulo, texto, icone: Icone }) => (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={metodo === valor}
            onClick={() => setMetodo(valor)}
            className={`rounded-xl p-3 text-left ring-1 transition ${metodo === valor
              ? 'bg-primary-50 ring-2 ring-primary-500' : 'bg-white ring-primary-100 hover:ring-primary-300'}`}
          >
            <Icone className="h-5 w-5 text-primary-700" aria-hidden="true" />
            <span className="mt-1.5 block text-sm font-semibold">{rotulo}</span>
            <span className="block text-xs text-primary-900/50">{texto}</span>
          </button>
        ))}
      </div>
      <button onClick={pagar} disabled={pagando} className="btn-primary mt-4 w-full py-3">
        {pagando ? <><Loader2 className="h-4 w-4 animate-spin" /> Processando…</> : `Pagar ${formatarPreco(total)}`}
      </button>
      <p className="mt-2 text-center text-xs text-primary-900/50">Pagamento simulado — ambiente acadêmico, nenhum valor é cobrado.</p>
    </div>
  )
}

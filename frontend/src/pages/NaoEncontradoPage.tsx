import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import { EstadoVazio } from '@/components/Estados'

export default function NaoEncontradoPage() {
  return (
    <div className="container-app py-20">
      <EstadoVazio
        icone={MapPinOff}
        titulo="Essa planta não brotou por aqui"
        texto="A página que você procurou não foi encontrada."
        acao={<Link to="/" className="btn-primary">Voltar ao início</Link>}
      />
    </div>
  )
}

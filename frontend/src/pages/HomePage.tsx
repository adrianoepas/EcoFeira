import { Link } from 'react-router-dom'
import { Leaf, ArrowRight, ShoppingBag, MapPin } from 'lucide-react'

export default function HomePage() {
  return (
    <div>
      {/* Hero - Mobile First */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <Leaf className="w-16 h-16 text-primary-200" aria-hidden="true" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Direto do campo para a sua mesa
          </h1>
          <p className="text-primary-100 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Produtos orgânicos e frescos de pequenos agricultores locais, sem intermediários e com rastreabilidade.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/catalogo" className="bg-white text-primary-700 font-semibold py-3 px-6 rounded-lg hover:bg-primary-50 transition-colors flex items-center justify-center gap-2">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              Ver Catálogo
            </Link>
            <Link to="/cadastro" className="border-2 border-white text-white font-semibold py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2">
              Seja um Produtor
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section className="py-12 px-4 bg-white" aria-labelledby="beneficios-titulo">
        <div className="max-w-6xl mx-auto">
          <h2 id="beneficios-titulo" className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-8">
            Por que EcoFeira?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { emoji: '🌱', title: 'Orgânico Certificado', desc: 'Verificamos a certificação de cada produtor.' },
              { emoji: '📍', title: 'Local e Geolocalizado', desc: 'Encontre produtores perto de você.' },
              { emoji: '💚', title: 'Comércio Justo', desc: 'Sem intermediários. O lucro vai direto ao produtor.' },
              { emoji: '🚚', title: 'Entrega Inteligente', desc: 'Roteirização otimizada para entregas semanais.' },
              { emoji: '🔒', title: 'Seguro e Transparente', desc: 'Pagamentos via Stripe, dados protegidos pela LGPD.' },
              { emoji: '📊', title: 'Painel do Produtor', desc: 'Gestão de estoque, vendas e finanças.' },
            ].map((item) => (
              <div key={item.title} className="card text-center">
                <div className="text-4xl mb-3" aria-hidden="true">{item.emoji}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-4 bg-primary-50">
        <div className="max-w-2xl mx-auto text-center">
          <MapPin className="w-10 h-10 text-primary-600 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Explore o Catálogo</h2>
          <p className="text-gray-600 mb-6">Frutas, verduras, grãos e muito mais. Filtre por categoria ou cidade.</p>
          <Link to="/catalogo" className="btn-primary inline-flex items-center gap-2 text-base py-3 px-8">
            Explorar agora <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}

import { Outlet, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Leaf, User, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../store/auth.store'
import { useCarrinhoStore } from '../store/carrinho.store'

export default function Layout() {
  const { usuario, logout } = useAuthStore()
  const { quantidadeTotal } = useCarrinhoStore()
  const navigate = useNavigate()
  const [menuAberto, setMenuAberto] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header - acessível com role e aria */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Navegação principal">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-700">
              <Leaf className="w-6 h-6" aria-hidden="true" />
              <span>EcoFeira</span>
            </Link>

            {/* Nav Desktop */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/catalogo" className="text-gray-600 hover:text-primary-700 font-medium transition-colors">
                Catálogo
              </Link>
              {usuario ? (
                <>
                  <Link to="/meus-pedidos" className="text-gray-600 hover:text-primary-700 font-medium transition-colors">
                    Meus Pedidos
                  </Link>
                  <span className="text-gray-500 text-sm">Olá, {usuario.nome.split(' ')[0]}</span>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 transition-colors" aria-label="Sair">
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-600 hover:text-primary-700 font-medium transition-colors">
                    Entrar
                  </Link>
                  <Link to="/cadastro" className="btn-primary text-sm">
                    Cadastrar
                  </Link>
                </>
              )}
              <Link to="/carrinho" className="relative p-2" aria-label={`Carrinho com ${quantidadeTotal()} itens`}>
                <ShoppingCart className="w-6 h-6 text-gray-700" />
                {quantidadeTotal() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold" aria-hidden="true">
                    {quantidadeTotal()}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMenuAberto(!menuAberto)}
              aria-expanded={menuAberto}
              aria-label="Menu"
            >
              {menuAberto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Nav */}
          {menuAberto && (
            <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-3">
              <Link to="/catalogo" className="text-gray-700 font-medium py-2" onClick={() => setMenuAberto(false)}>Catálogo</Link>
              <Link to="/carrinho" className="text-gray-700 font-medium py-2" onClick={() => setMenuAberto(false)}>Carrinho ({quantidadeTotal()})</Link>
              {usuario ? (
                <>
                  <Link to="/meus-pedidos" className="text-gray-700 font-medium py-2" onClick={() => setMenuAberto(false)}>Meus Pedidos</Link>
                  <button onClick={handleLogout} className="text-red-600 font-medium py-2 text-left">Sair</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 font-medium py-2" onClick={() => setMenuAberto(false)}>Entrar</Link>
                  <Link to="/cadastro" className="btn-primary text-center" onClick={() => setMenuAberto(false)}>Cadastrar</Link>
                </>
              )}
            </div>
          )}
        </nav>
      </header>

      {/* Conteúdo principal */}
      <main className="flex-1" id="main-content">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Leaf className="w-5 h-5 text-primary-400" />
            <span className="font-bold text-white">EcoFeira</span>
          </div>
          <p className="text-sm">Marketplace Agrícola Local — Comércio justo e sustentável 🌱</p>
        </div>
      </footer>
    </div>
  )
}

import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingBag, LogOut, Menu, X, Sprout, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { quantidadeCarrinho, useCarrinhoStore } from '@/store/carrinho.store'
import { MODO_DEMO } from '@/services/api'
import { reiniciarDemo } from '@/services/mockApi'
import Logo from './Logo'

const linkClasse = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-2 text-sm font-medium transition ${
    isActive ? 'bg-primary-100 text-primary-900' : 'text-primary-900/70 hover:bg-primary-50 hover:text-primary-900'}`

export default function Layout() {
  const { usuario, logout } = useAuthStore()
  const itens = useCarrinhoStore((s) => s.itens)
  const qtd = quantidadeCarrinho(itens)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const [menuAberto, setMenuAberto] = useState(false)

  // Ao trocar de página: fecha o menu e volta ao topo.
  useEffect(() => {
    setMenuAberto(false)
    window.scrollTo({ top: 0 })
  }, [pathname])

  const sair = () => {
    logout()
    queryClient.clear()
    navigate('/')
  }

  const links = (
    <>
      <NavLink to="/catalogo" className={linkClasse}>Plantas</NavLink>
      <NavLink to="/produtores" className={linkClasse}>Viveiros</NavLink>
      {usuario && <NavLink to="/meus-pedidos" className={linkClasse}>Meus pedidos</NavLink>}
      {usuario && usuario.role !== 'CONSUMIDOR' && (
        <NavLink to="/painel" className={linkClasse}>Meu painel</NavLink>
      )}
    </>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-50 border-b border-primary-100/60 bg-creme-50/85 backdrop-blur-md">
        <nav className="container-app flex h-16 items-center gap-4" aria-label="Navegação principal">
          <Logo />

          <div className="ml-6 hidden items-center gap-1 md:flex">{links}</div>

          <div className="ml-auto flex items-center gap-2">
            {usuario ? (
              <div className="hidden items-center gap-2 md:flex">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-200 text-sm font-bold text-primary-900" aria-hidden="true">
                  {usuario.nome.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-medium text-primary-900">{usuario.nome.split(' ')[0]}</span>
                <button onClick={sair} className="btn-ghost px-2.5" aria-label="Sair da conta" title="Sair">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-1 md:flex">
                <Link to="/login" className="btn-ghost">Entrar</Link>
                <Link to="/cadastro" className="btn-secondary">Criar conta</Link>
              </div>
            )}

            <Link
              to="/carrinho"
              className="relative grid h-10 w-10 place-items-center rounded-full bg-primary-700 text-white shadow-suave transition hover:bg-primary-800"
              aria-label={`Carrinho com ${qtd} ${qtd === 1 ? 'item' : 'itens'}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {qtd > 0 && (
                <span key={qtd} className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-surgir place-items-center rounded-full bg-tomate-500 px-1 text-[11px] font-bold" aria-hidden="true">
                  {qtd}
                </span>
              )}
            </Link>

            <button
              className="grid h-10 w-10 place-items-center rounded-full text-primary-900 hover:bg-primary-50 md:hidden"
              onClick={() => setMenuAberto((v) => !v)}
              aria-expanded={menuAberto}
              aria-controls="menu-mobile"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            >
              {menuAberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {menuAberto && (
          <div id="menu-mobile" className="container-app flex flex-col gap-1 border-t border-primary-100/60 pb-4 pt-3 md:hidden animate-surgir">
            {links}
            <div className="mt-2 border-t border-primary-100/60 pt-3">
              {usuario ? (
                <button onClick={sair} className="btn-ghost w-full justify-start text-tomate-600">
                  <LogOut className="h-4 w-4" /> Sair ({usuario.nome.split(' ')[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-secondary">Entrar</Link>
                  <Link to="/cadastro" className="btn-primary">Criar conta</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 bg-primary-900 text-primary-100">
        <div className="container-app grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo claro />
            <p className="mt-3 max-w-sm text-sm text-primary-100/70">
              Marketplace de plantas de viveiros locais: conecta quem cultiva a quem quer mais verde em casa, com comércio justo e sem intermediários.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Explorar</p>
            <ul className="mt-3 space-y-2 text-sm text-primary-100/70">
              <li><Link to="/catalogo" className="hover:text-white">Plantas</Link></li>
              <li><Link to="/produtores" className="hover:text-white">Viveiros</Link></li>
              <li><Link to="/cadastro?perfil=PRODUTOR" className="hover:text-white">Venda na EcoFeira</Link></li>
              <li><Link to="/creditos" className="hover:text-white">Créditos das fotos</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Projeto acadêmico</p>
            <p className="mt-3 text-sm text-primary-100/70">
              Desenvolvimento Web Orientado a IA — CEUB<br />
              React + Vite · Java 17 + Spring Boot 3
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-app flex flex-col items-center justify-between gap-3 py-4 text-xs text-primary-100/60 sm:flex-row">
            <span className="inline-flex items-center gap-1.5"><Sprout className="h-3.5 w-3.5" /> EcoFeira © 2026</span>
            {MODO_DEMO && (
              <button
                onClick={() => { reiniciarDemo(); window.location.reload() }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 hover:bg-white/10"
                title="Apaga pedidos e cadastros feitos nesta demonstração"
              >
                <RotateCcw className="h-3 w-3" /> Modo demonstração · reiniciar dados
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

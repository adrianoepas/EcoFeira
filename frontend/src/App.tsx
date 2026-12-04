import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuthStore } from './store/auth.store'
import type { Role } from './types'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CatalogoPage from './pages/CatalogoPage'
import ProdutoPage from './pages/ProdutoPage'
import ProdutoresPage from './pages/ProdutoresPage'
import ProdutorPage from './pages/ProdutorPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CarrinhoPage from './pages/CarrinhoPage'
import MeusPedidosPage from './pages/MeusPedidosPage'
import PainelProdutorPage from './pages/PainelProdutorPage'
import NaoEncontradoPage from './pages/NaoEncontradoPage'
import CreditosPage from './pages/CreditosPage'

/** Exige login (e opcionalmente um perfil). Guarda a página de origem para voltar depois do login. */
function RotaProtegida({ children, perfis }: { children: ReactNode; perfis?: Role[] }) {
  const { token, usuario } = useAuthStore()
  const location = useLocation()
  if (!token) return <Navigate to="/login" replace state={{ de: location.pathname }} />
  if (perfis && usuario && !perfis.includes(usuario.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

// HashRouter: as rotas ficam depois do "#", então o GitHub Pages (que só serve
// arquivos estáticos) nunca devolve 404 ao recarregar uma página interna.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogo" element={<CatalogoPage />} />
          <Route path="produto/:id" element={<ProdutoPage />} />
          <Route path="produtores" element={<ProdutoresPage />} />
          <Route path="produtor/:id" element={<ProdutorPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="cadastro" element={<RegisterPage />} />
          <Route path="carrinho" element={<CarrinhoPage />} />
          <Route path="creditos" element={<CreditosPage />} />
          <Route path="meus-pedidos" element={<RotaProtegida><MeusPedidosPage /></RotaProtegida>} />
          <Route
            path="painel"
            element={<RotaProtegida perfis={['PRODUTOR', 'ADMIN']}><PainelProdutorPage /></RotaProtegida>}
          />
          <Route path="*" element={<NaoEncontradoPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

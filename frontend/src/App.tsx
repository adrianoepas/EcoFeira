import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth.store'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CatalogoPage from './pages/CatalogoPage'
import ProdutoPage from './pages/ProdutoPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CarrinhoPage from './pages/CarrinhoPage'
import MeusPedidosPage from './pages/MeusPedidosPage'
import ProdutorPage from './pages/ProdutorPage'

function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore()
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogo" element={<CatalogoPage />} />
          <Route path="produto/:id" element={<ProdutoPage />} />
          <Route path="produtor/:id" element={<ProdutorPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="cadastro" element={<RegisterPage />} />
          <Route
            path="carrinho"
            element={<RotaProtegida><CarrinhoPage /></RotaProtegida>}
          />
          <Route
            path="meus-pedidos"
            element={<RotaProtegida><MeusPedidosPage /></RotaProtegida>}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

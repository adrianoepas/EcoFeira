import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Leaf } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import { authService } from '../services'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authService.login(data)
      setAuth(res.data.access_token, res.data.usuario)
      toast.success(`Bem-vindo, ${res.data.usuario.nome.split(' ')[0]}! 🌱`)
      navigate('/')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Credenciais inválidas')
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Leaf className="w-12 h-12 text-primary-600 mx-auto mb-2" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-gray-900">Entrar na EcoFeira</h1>
          <p className="text-gray-500 text-sm mt-1">Acesse sua conta</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className="input-field"
              aria-describedby={errors.email ? 'email-error' : undefined}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p id="email-error" role="alert" className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              {...register('senha')}
              className="input-field"
              aria-describedby={errors.senha ? 'senha-error' : undefined}
              aria-invalid={!!errors.senha}
            />
            {errors.senha && <p id="senha-error" role="alert" className="text-red-600 text-xs mt-1">{errors.senha.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5 disabled:opacity-60">
            {isSubmitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Não tem conta?{' '}
          <Link to="/cadastro" className="text-primary-600 font-medium hover:underline">Cadastre-se</Link>
        </p>
      </div>
    </div>
  )
}

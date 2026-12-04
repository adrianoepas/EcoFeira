import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useQueryClient } from '@tanstack/react-query'
import { LogIn } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authService } from '@/services'
import { mensagemErro } from '@/lib/formato'
import AuthCard from '@/components/AuthCard'

const schema = z.object({
  email: z.string().trim().email('E-mail inválido'),
  senha: z.string().min(1, 'Informe a senha'),
})
type Form = z.infer<typeof schema>

const CONTAS_DEMO = [
  { rotulo: 'Consumidor', email: 'cliente@ecofeira.com', senha: '123456' },
  { rotulo: 'Viveiro', email: 'produtor@ecofeira.com', senha: '123456' },
]

export default function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const destino = (location.state as { de?: string } | null)?.de ?? '/'

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async ({ email, senha }: Form) => {
    try {
      const res = await authService.login(email, senha)
      setAuth(res.access_token, res.usuario)
      queryClient.clear()
      toast.success(`Que bom te ver, ${res.usuario.nome.split(' ')[0]}!`)
      navigate(destino, { replace: true })
    } catch (err) {
      toast.error(mensagemErro(err, 'Credenciais inválidas'))
    }
  }

  return (
    <AuthCard
      titulo="Entrar"
      subtitulo="Acesse sua conta para finalizar a compra."
      rodape={<>Ainda não tem conta? <Link to="/cadastro" className="font-semibold text-primary-700 hover:underline">Cadastre-se</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="label">E-mail</label>
          <input id="email" type="email" autoComplete="email" {...register('email')} className="input-field"
            aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-erro' : undefined} />
          {errors.email && <p id="email-erro" role="alert" className="erro-campo">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="senha" className="label">Senha</label>
          <input id="senha" type="password" autoComplete="current-password" {...register('senha')} className="input-field"
            aria-invalid={!!errors.senha} aria-describedby={errors.senha ? 'senha-erro' : undefined} />
          {errors.senha && <p id="senha-erro" role="alert" className="erro-campo">{errors.senha.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
          <LogIn className="h-4 w-4" /> {isSubmitting ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 rounded-xl bg-creme-100 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-900/60">Contas de demonstração</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {CONTAS_DEMO.map((c) => (
            <button
              key={c.email}
              type="button"
              onClick={() => { setValue('email', c.email); setValue('senha', c.senha); handleSubmit(onSubmit)() }}
              className="rounded-lg bg-white px-3 py-2 text-left text-sm ring-1 ring-primary-100 transition hover:ring-primary-300"
            >
              <span className="block font-semibold text-primary-900">{c.rotulo}</span>
              <span className="block truncate text-xs text-primary-900/50">{c.email}</span>
            </button>
          ))}
        </div>
      </div>
    </AuthCard>
  )
}

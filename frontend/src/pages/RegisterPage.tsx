import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useQueryClient } from '@tanstack/react-query'
import { ShoppingBasket, Tractor } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authService } from '@/services'
import { mensagemErro } from '@/lib/formato'
import AuthCard from '@/components/AuthCard'

const schema = z.object({
  nome: z.string().trim().min(3, 'Informe seu nome completo'),
  email: z.string().trim().email('E-mail inválido'),
  senha: z.string().min(6, 'A senha precisa de pelo menos 6 caracteres').max(72),
  role: z.enum(['CONSUMIDOR', 'PRODUTOR']),
})
type Form = z.infer<typeof schema>

const PERFIS = [
  { valor: 'CONSUMIDOR', titulo: 'Quero comprar', texto: 'Plantas entregues em casa', icone: ShoppingBasket },
  { valor: 'PRODUTOR', titulo: 'Tenho um viveiro', texto: 'Anuncie suas plantas e mudas', icone: Tractor },
] as const

export default function RegisterPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { role: params.get('perfil') === 'PRODUTOR' ? 'PRODUTOR' : 'CONSUMIDOR' },
  })
  const role = watch('role')

  const onSubmit = async (dados: Form) => {
    try {
      const res = await authService.register(dados)
      setAuth(res.access_token, res.usuario)
      queryClient.clear()
      toast.success('Conta criada! Bem-vindo à EcoFeira 🌱')
      navigate(res.usuario.role === 'PRODUTOR' ? '/painel' : '/catalogo', { replace: true })
    } catch (err) {
      toast.error(mensagemErro(err))
    }
  }

  const campo = (id: keyof Form, rotulo: string, tipo: string, auto: string) => (
    <div>
      <label htmlFor={id} className="label">{rotulo}</label>
      <input id={id} type={tipo} autoComplete={auto} {...register(id)} className="input-field"
        aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-erro` : undefined} />
      {errors[id] && <p id={`${id}-erro`} role="alert" className="erro-campo">{errors[id]?.message}</p>}
    </div>
  )

  return (
    <AuthCard
      titulo="Criar conta"
      subtitulo="Leva menos de um minuto."
      rodape={<>Já tem conta? <Link to="/login" className="font-semibold text-primary-700 hover:underline">Entrar</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <fieldset>
          <legend className="label">Como você vai usar a EcoFeira?</legend>
          <div className="grid grid-cols-2 gap-2">
            {PERFIS.map(({ valor, titulo, texto, icone: Icone }) => (
              <label
                key={valor}
                className={`cursor-pointer rounded-xl p-3 ring-1 transition ${role === valor
                  ? 'bg-primary-50 ring-2 ring-primary-500' : 'ring-primary-100 hover:ring-primary-300'}`}
              >
                <input type="radio" value={valor} {...register('role')} className="sr-only" />
                <Icone className="h-5 w-5 text-primary-700" aria-hidden="true" />
                <span className="mt-2 block text-sm font-semibold text-primary-950">{titulo}</span>
                <span className="block text-xs text-primary-900/60">{texto}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {campo('nome', 'Nome completo', 'text', 'name')}
        {campo('email', 'E-mail', 'email', 'email')}
        {campo('senha', 'Senha', 'password', 'new-password')}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
          {isSubmitting ? 'Criando conta…' : 'Criar conta'}
        </button>
        <p className="text-center text-xs text-primary-900/50">
          Seus dados são usados só para pedidos e entregas (LGPD). A senha é guardada criptografada.
        </p>
      </form>
    </AuthCard>
  )
}

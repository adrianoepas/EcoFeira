import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Plus, Pencil, Trash2, Package, Boxes, Wallet, Store, X } from 'lucide-react'
import { produtoresService, produtosService } from '@/services'
import { CATEGORIAS, OPCOES_LUZ } from '@/lib/categorias'
import { formatarPreco, mensagemErro } from '@/lib/formato'
import { useAuthStore } from '@/store/auth.store'
import type { Produto, ProdutoPayload } from '@/types'
import ProdutoArte from '@/components/ProdutoArte'
import { Local, SeloOrganico } from '@/components/Selos'

// ---------- Cadastro do perfil de produtor ----------

const schemaPerfil = z.object({
  nomeFantasia: z.string().trim().min(3, 'Informe o nome do seu viveiro'),
  cpfCnpj: z.string().trim().regex(/^[0-9./-]{11,18}$/, 'CPF ou CNPJ inválido'),
  cidade: z.string().trim().min(2, 'Informe a cidade'),
  estado: z.string().trim().regex(/^[A-Za-z]{2}$/, 'Use a sigla, ex.: DF'),
  descricao: z.string().max(1000).optional(),
  certificacaoOrganica: z.boolean().optional(),
  numeroCertificacao: z.string().max(60).optional(),
})
type FormPerfil = z.infer<typeof schemaPerfil>

function CriarPerfil() {
  const queryClient = useQueryClient()
  const atualizarUsuario = useAuthStore((s) => s.atualizarUsuario)
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormPerfil>({
    resolver: zodResolver(schemaPerfil),
    defaultValues: { estado: 'DF' },
  })

  const onSubmit = async (dados: FormPerfil) => {
    try {
      await produtoresService.criar({ ...dados, estado: dados.estado.toUpperCase() })
      atualizarUsuario({ role: 'PRODUTOR' })
      toast.success('Viveiro cadastrado! Agora é só anunciar suas plantas.')
      queryClient.invalidateQueries({ queryKey: ['meu-produtor'] })
      queryClient.invalidateQueries({ queryKey: ['produtores'] })
    } catch (err) {
      toast.error(mensagemErro(err))
    }
  }

  const erro = (campo: keyof FormPerfil) =>
    errors[campo] && <p role="alert" className="erro-campo">{errors[campo]?.message}</p>

  return (
    <div className="container-app max-w-2xl py-12 animate-surgir">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-700 text-primary-100"><Store className="h-7 w-7" /></span>
      <h1 className="mt-5 text-4xl font-semibold text-primary-950">Cadastre seu viveiro</h1>
      <p className="mt-2 text-primary-900/60">Esses dados aparecem para os consumidores no seu perfil.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-8 grid gap-4 p-6 sm:grid-cols-2 sm:p-8" noValidate>
        <div className="sm:col-span-2">
          <label htmlFor="nomeFantasia" className="label">Nome do viveiro</label>
          <input id="nomeFantasia" {...register('nomeFantasia')} placeholder="Viveiro Bem-Te-Vi" className="input-field" />
          {erro('nomeFantasia')}
        </div>
        <div>
          <label htmlFor="cpfCnpj" className="label">CPF ou CNPJ</label>
          <input id="cpfCnpj" {...register('cpfCnpj')} placeholder="000.000.000-00" className="input-field" inputMode="numeric" />
          {erro('cpfCnpj')}
        </div>
        <div className="grid grid-cols-[1fr_5rem] gap-2">
          <div>
            <label htmlFor="cidade" className="label">Cidade</label>
            <input id="cidade" {...register('cidade')} className="input-field" />
            {erro('cidade')}
          </div>
          <div>
            <label htmlFor="estado" className="label">UF</label>
            <input id="estado" {...register('estado')} maxLength={2} className="input-field uppercase" />
            {erro('estado')}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="descricao" className="label">Conte sua história <span className="font-normal text-primary-900/40">(opcional)</span></label>
          <textarea id="descricao" rows={3} {...register('descricao')} className="input-field resize-none"
            placeholder="Há quanto tempo cultiva, quais plantas são a especialidade…" />
        </div>
        <label className="flex items-center gap-3 sm:col-span-2">
          <input type="checkbox" {...register('certificacaoOrganica')} className="h-5 w-5 rounded accent-primary-700" />
          <span className="text-sm font-medium text-primary-900">Tenho certificação de cultivo orgânico</span>
        </label>
        {watch('certificacaoOrganica') && (
          <div className="sm:col-span-2">
            <label htmlFor="numeroCertificacao" className="label">Número do certificado</label>
            <input id="numeroCertificacao" {...register('numeroCertificacao')} className="input-field" />
          </div>
        )}
        <button type="submit" disabled={isSubmitting} className="btn-primary py-3 sm:col-span-2">
          {isSubmitting ? 'Salvando…' : 'Cadastrar viveiro'}
        </button>
      </form>
    </div>
  )
}

// ---------- Formulário de produto (criar e editar) ----------

const schemaProduto = z.object({
  nome: z.string().trim().min(2, 'Informe o nome'),
  descricao: z.string().max(1000).optional(),
  preco: z.coerce.number({ invalid_type_error: 'Informe o preço' }).positive('Preço deve ser maior que zero'),
  unidade: z.string().trim().min(1, 'Informe a unidade'),
  estoque: z.coerce.number({ invalid_type_error: 'Informe o estoque' }).int('Use número inteiro').min(0, 'Não pode ser negativo'),
  categoria: z.enum(['FOLHAGENS', 'FLORIFERAS', 'ORQUIDEAS', 'SUCULENTAS', 'CACTOS', 'ERVAS', 'FRUTIFERAS', 'OUTROS']),
  luz: z.string().optional(),
  rega: z.string().max(40).optional(),
  imagem: z.union([z.literal(''), z.string().trim().url('Informe um link de imagem válido (https://…)')]).optional(),
})
type FormProduto = z.infer<typeof schemaProduto>

function FormularioProduto({ produto, onFechar }: { produto?: Produto; onFechar: () => void }) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormProduto>({
    resolver: zodResolver(schemaProduto),
    defaultValues: produto
      ? { nome: produto.nome, descricao: produto.descricao ?? '', preco: produto.preco, unidade: produto.unidade,
          estoque: produto.estoque, categoria: produto.categoria, luz: produto.luz ?? '', rega: produto.rega ?? '',
          imagem: produto.imagem ?? '' }
      : { unidade: 'vaso 15 cm', categoria: 'FOLHAGENS', luz: 'Luz indireta' },
  })

  const onSubmit = async (dados: FormProduto) => {
    const payload: ProdutoPayload = {
      ...dados,
      preco: Math.round(dados.preco * 100) / 100,
      luz: dados.luz || undefined,
      rega: dados.rega || undefined,
      imagem: dados.imagem || undefined,
    }
    try {
      if (produto) await produtosService.atualizar(produto.id, payload)
      else await produtosService.criar(payload)
      toast.success(produto ? 'Planta atualizada' : 'Planta anunciada no catálogo!')
      queryClient.invalidateQueries({ queryKey: ['meu-produtor'] })
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      onFechar()
    } catch (err) {
      toast.error(mensagemErro(err))
    }
  }

  const erro = (campo: keyof FormProduto) =>
    errors[campo] && <p role="alert" className="erro-campo">{errors[campo]?.message}</p>

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card grid gap-4 p-6 sm:grid-cols-6 animate-surgir" noValidate>
      <div className="flex items-center justify-between sm:col-span-6">
        <h2 className="text-xl font-semibold">{produto ? `Editar ${produto.nome}` : 'Nova planta'}</h2>
        <button type="button" onClick={onFechar} className="btn-ghost px-2" aria-label="Fechar formulário"><X className="h-4 w-4" /></button>
      </div>
      <div className="sm:col-span-4">
        <label htmlFor="p-nome" className="label">Nome</label>
        <input id="p-nome" {...register('nome')} placeholder="Ex.: Costela-de-adão" className="input-field" />
        {erro('nome')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-categoria" className="label">Categoria</label>
        <select id="p-categoria" {...register('categoria')} className="input-field">
          {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.rotulo}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-preco" className="label">Preço (R$)</label>
        <input id="p-preco" type="number" step="0.01" min="0" {...register('preco')} className="input-field" />
        {erro('preco')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-unidade" className="label">Tamanho / vaso</label>
        <input id="p-unidade" {...register('unidade')} list="unidades" className="input-field" />
        <datalist id="unidades">{['vaso 9 cm', 'vaso 12 cm', 'vaso 15 cm', 'vaso 21 cm', 'cuia 15 cm', 'muda 40 cm', 'muda 60 cm'].map((u) => <option key={u} value={u} />)}</datalist>
        {erro('unidade')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-estoque" className="label">Estoque</label>
        <input id="p-estoque" type="number" min="0" step="1" {...register('estoque')} className="input-field" />
        {erro('estoque')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-luz" className="label">Luz</label>
        <select id="p-luz" {...register('luz')} className="input-field">
          <option value="">—</option>
          {OPCOES_LUZ.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-rega" className="label">Rega</label>
        <input id="p-rega" {...register('rega')} placeholder="1x por semana" className="input-field" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-imagem" className="label">Link da foto <span className="font-normal text-primary-900/40">(opcional)</span></label>
        <input id="p-imagem" type="url" {...register('imagem')} placeholder="https://…" className="input-field" />
        {erro('imagem')}
      </div>
      <div className="sm:col-span-6">
        <label htmlFor="p-descricao" className="label">Descrição <span className="font-normal text-primary-900/40">(opcional)</span></label>
        <textarea id="p-descricao" rows={2} {...register('descricao')} className="input-field resize-none" />
      </div>
      <div className="flex justify-end gap-2 sm:col-span-6">
        <button type="button" onClick={onFechar} className="btn-ghost">Cancelar</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Salvando…' : 'Salvar produto'}</button>
      </div>
    </form>
  )
}

// ---------- Painel ----------

export default function PainelProdutorPage() {
  const queryClient = useQueryClient()
  const [editando, setEditando] = useState<Produto | 'novo' | null>(null)
  const { data: produtor, isLoading, isError } = useQuery({
    queryKey: ['meu-produtor'],
    queryFn: produtoresService.meuPerfil,
    retry: false,
  })

  const remover = useMutation({
    mutationFn: (id: string) => produtosService.remover(id),
    onSuccess: () => {
      toast.info('Planta retirada do catálogo')
      queryClient.invalidateQueries({ queryKey: ['meu-produtor'] })
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
    },
    onError: (err) => toast.error(mensagemErro(err)),
  })

  if (isLoading) return <div className="container-app py-12"><div className="h-40 animate-pulse rounded-3xl bg-creme-100" /></div>
  if (isError || !produtor) return <CriarPerfil />

  const estoqueTotal = produtor.produtos.reduce((t, p) => t + p.estoque, 0)
  const valorEstoque = produtor.produtos.reduce((t, p) => t + p.estoque * p.preco, 0)
  const indicadores = [
    { icone: Package, rotulo: 'Plantas no catálogo', valor: String(produtor.totalProdutos) },
    { icone: Boxes, rotulo: 'Unidades em estoque', valor: String(estoqueTotal) },
    { icone: Wallet, rotulo: 'Valor em estoque', valor: formatarPreco(valorEstoque) },
  ]

  return (
    <div className="container-app py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-500">Painel do viveiro</p>
          <h1 className="text-4xl font-semibold text-primary-950">{produtor.nomeFantasia}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-primary-900/60">
            <Local cidade={produtor.cidade} estado={produtor.estado} />
            {produtor.certificacaoOrganica && <SeloOrganico compacto />}
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/produtor/${produtor.id}`} className="btn-secondary">Ver meu viveiro</Link>
          <button onClick={() => setEditando('novo')} className="btn-primary"><Plus className="h-4 w-4" /> Nova planta</button>
        </div>
      </header>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {indicadores.map(({ icone: Icone, rotulo, valor }) => (
          <div key={rotulo} className="card flex items-center gap-4 p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary-700"><Icone className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <dt className="text-sm text-primary-900/60">{rotulo}</dt>
              <dd className="font-display text-2xl font-semibold text-primary-950">{valor}</dd>
            </div>
          </div>
        ))}
      </dl>

      {editando && (
        <div className="mt-8">
          <FormularioProduto key={editando === 'novo' ? 'novo' : editando.id}
            produto={editando === 'novo' ? undefined : editando} onFechar={() => setEditando(null)} />
        </div>
      )}

      <section className="mt-8" aria-labelledby="titulo-meus-produtos">
        <h2 id="titulo-meus-produtos" className="mb-4 text-2xl font-semibold text-primary-950">Minhas plantas</h2>
        {produtor.produtos.length === 0 ? (
          <div className="card p-10 text-center text-primary-900/60">
            Você ainda não anunciou nada. <button onClick={() => setEditando('novo')} className="font-semibold text-primary-700 hover:underline">Anunciar a primeira planta</button>
          </div>
        ) : (
          <div className="card divide-y divide-primary-100 overflow-hidden">
            {produtor.produtos.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <ProdutoArte nome={p.nome} imagem={p.imagem} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-primary-950">{p.nome}</p>
                  <p className="text-sm text-primary-900/60">{formatarPreco(p.preco)} · {p.unidade}</p>
                </div>
                <span className={`chip hidden sm:inline-flex ${p.estoque === 0 ? 'bg-tomate-50 text-tomate-600' : p.estoque <= 10 ? 'bg-mel-100 text-mel-600' : 'bg-primary-50 text-primary-700'}`}>
                  {p.estoque === 0 ? 'Esgotado' : `${p.estoque} em estoque`}
                </span>
                <button onClick={() => setEditando(p)} className="btn-ghost px-2.5" aria-label={`Editar ${p.nome}`}><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remover.mutate(p.id)} className="btn-ghost px-2.5 text-tomate-600 hover:bg-tomate-50" aria-label={`Remover ${p.nome}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

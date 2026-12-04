const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarPreco = (valor: number | string) => moeda.format(Number(valor))

export const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

export const codigoPedido = (id: string) => `#${id.slice(0, 8).toUpperCase()}`

/** Extrai a mensagem de erro padronizada da API ({ message }). */
export function mensagemErro(erro: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  const resposta = (erro as { response?: { data?: { message?: string | string[] } } })?.response?.data
  const msg = resposta?.message
  if (Array.isArray(msg)) return msg.join('; ')
  if (msg) return msg
  if ((erro as { code?: string })?.code === 'ECONNABORTED') return 'O servidor demorou para responder. Tente de novo.'
  return padrao
}

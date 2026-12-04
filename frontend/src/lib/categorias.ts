import type { Categoria, StatusPedido } from '@/types'
import creditos from '@/mock/creditos-fotos.json'

/** URL de uma foto real (Wikimedia Commons) pela chave do arquivo de créditos. */
export const foto = (chave: string) => creditos.find((c) => c.chave === chave)?.url ?? ''

interface InfoCategoria {
  valor: Categoria
  rotulo: string
  descricao: string
  /** Foto que representa a categoria na página inicial. */
  foto: string
}

export const CATEGORIAS: InfoCategoria[] = [
  { valor: 'FOLHAGENS', rotulo: 'Folhagens', descricao: 'Verde para dentro de casa', foto: foto('monstera') },
  { valor: 'FLORIFERAS', rotulo: 'Floríferas', descricao: 'Cor o ano inteiro', foto: foto('anturio') },
  { valor: 'ORQUIDEAS', rotulo: 'Orquídeas', descricao: 'Prontas para florir', foto: foto('cattleya') },
  { valor: 'SUCULENTAS', rotulo: 'Suculentas', descricao: 'Pouca rega, muito charme', foto: foto('echeveria') },
  { valor: 'CACTOS', rotulo: 'Cactos', descricao: 'Para sol forte', foto: foto('echinopsis') },
  { valor: 'ERVAS', rotulo: 'Ervas', descricao: 'Horta na janela', foto: foto('manjericao') },
  { valor: 'FRUTIFERAS', rotulo: 'Frutíferas', descricao: 'Mudas para o quintal', foto: foto('jabuticaba') },
  { valor: 'OUTROS', rotulo: 'Outros', descricao: 'Mais achados', foto: foto('ninho') },
]

export const infoCategoria = (c: Categoria) => CATEGORIAS.find((x) => x.valor === c) ?? CATEGORIAS[7]

export const OPCOES_LUZ = ['Sol pleno', 'Meia-sombra', 'Luz indireta', 'Sombra']

export const STATUS_PEDIDO: Record<StatusPedido, { rotulo: string; classe: string; passo: number }> = {
  PENDENTE: { rotulo: 'Aguardando pagamento', classe: 'bg-mel-100 text-mel-600', passo: 0 },
  CONFIRMADO: { rotulo: 'Pago', classe: 'bg-primary-100 text-primary-700', passo: 1 },
  EM_PREPARO: { rotulo: 'Em preparo', classe: 'bg-primary-100 text-primary-700', passo: 2 },
  EM_ENTREGA: { rotulo: 'Saiu para entrega', classe: 'bg-sky-100 text-sky-700', passo: 3 },
  ENTREGUE: { rotulo: 'Entregue', classe: 'bg-primary-700 text-white', passo: 4 },
  CANCELADO: { rotulo: 'Cancelado', classe: 'bg-stone-200 text-stone-600', passo: -1 },
}

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ItemCarrinho {
  produtoId: string
  nome: string
  preco: number
  quantidade: number
  imagem?: string
  unidade: string
}

interface CarrinhoState {
  itens: ItemCarrinho[]
  adicionarItem: (item: ItemCarrinho) => void
  removerItem: (produtoId: string) => void
  atualizarQuantidade: (produtoId: string, quantidade: number) => void
  limpar: () => void
  total: () => number
  quantidadeTotal: () => number
}

export const useCarrinhoStore = create<CarrinhoState>()(
  persist(
    (set, get) => ({
      itens: [],
      adicionarItem: (item) => {
        const { itens } = get()
        const existe = itens.find((i) => i.produtoId === item.produtoId)
        if (existe) {
          set({
            itens: itens.map((i) =>
              i.produtoId === item.produtoId
                ? { ...i, quantidade: i.quantidade + item.quantidade }
                : i
            ),
          })
        } else {
          set({ itens: [...itens, item] })
        }
      },
      removerItem: (produtoId) =>
        set({ itens: get().itens.filter((i) => i.produtoId !== produtoId) }),
      atualizarQuantidade: (produtoId, quantidade) => {
        if (quantidade <= 0) {
          get().removerItem(produtoId)
        } else {
          set({
            itens: get().itens.map((i) =>
              i.produtoId === produtoId ? { ...i, quantidade } : i
            ),
          })
        }
      },
      limpar: () => set({ itens: [] }),
      total: () =>
        get().itens.reduce((acc, i) => acc + i.preco * i.quantidade, 0),
      quantidadeTotal: () =>
        get().itens.reduce((acc, i) => acc + i.quantidade, 0),
    }),
    { name: 'ecofeira-carrinho' }
  )
)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Categoria, Produto } from '@/types'

export interface ItemCarrinho {
  produtoId: string
  nome: string
  preco: number
  unidade: string
  categoria: Categoria
  estoque: number
  produtorNome: string
  imagem?: string | null
  quantidade: number
}

interface CarrinhoState {
  itens: ItemCarrinho[]
  /** Adiciona respeitando o estoque. Retorna false se não couber. */
  adicionar: (produto: Produto, quantidade?: number) => boolean
  remover: (produtoId: string) => void
  alterarQuantidade: (produtoId: string, quantidade: number) => void
  limpar: () => void
}

export const useCarrinhoStore = create<CarrinhoState>()(
  persist(
    (set, get) => ({
      itens: [],
      adicionar: (produto, quantidade = 1) => {
        const atual = get().itens.find((i) => i.produtoId === produto.id)
        const nova = (atual?.quantidade ?? 0) + quantidade
        if (nova > produto.estoque) return false
        if (atual) {
          set({ itens: get().itens.map((i) => (i.produtoId === produto.id ? { ...i, quantidade: nova } : i)) })
        } else {
          set({
            itens: [
              ...get().itens,
              {
                produtoId: produto.id,
                nome: produto.nome,
                preco: Number(produto.preco),
                unidade: produto.unidade,
                categoria: produto.categoria,
                estoque: produto.estoque,
                produtorNome: produto.produtor.nomeFantasia,
                imagem: produto.imagem,
                quantidade,
              },
            ],
          })
        }
        return true
      },
      remover: (produtoId) => set({ itens: get().itens.filter((i) => i.produtoId !== produtoId) }),
      alterarQuantidade: (produtoId, quantidade) => {
        if (quantidade <= 0) return get().remover(produtoId)
        set({
          itens: get().itens.map((i) =>
            i.produtoId === produtoId ? { ...i, quantidade: Math.min(quantidade, i.estoque) } : i,
          ),
        })
      },
      limpar: () => set({ itens: [] }),
    }),
    { name: 'ecofeira-carrinho-v2' },
  ),
)

export const totalCarrinho = (itens: ItemCarrinho[]) => itens.reduce((t, i) => t + i.preco * i.quantidade, 0)
export const quantidadeCarrinho = (itens: ItemCarrinho[]) => itens.reduce((t, i) => t + i.quantidade, 0)

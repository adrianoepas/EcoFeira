import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CriarProdutoDto } from './dto/criar-produto.dto';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { Categoria } from '@prisma/client';

@Injectable()
export class ProdutosService {
  constructor(private prisma: PrismaService) {}

  async criar(produtorId: string, dto: CriarProdutoDto) {
    return this.prisma.produto.create({
      data: { ...dto, produtorId },
      include: { produtor: { select: { nomeFantasia: true, cidade: true } } },
    });
  }

  async listar(categoria?: Categoria, cidade?: string) {
    return this.prisma.produto.findMany({
      where: {
        ativo: true,
        ...(categoria && { categoria }),
        ...(cidade && { produtor: { cidade } }),
      },
      include: {
        produtor: {
          select: { nomeFantasia: true, cidade: true, estado: true, latitude: true, longitude: true },
        },
      },
      orderBy: { criadoEm: 'desc' },
    });
  }

  async buscarPorId(id: string) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: { produtor: true },
    });
    if (!produto) throw new NotFoundException('Produto não encontrado');
    return produto;
  }

  async atualizar(id: string, dto: AtualizarProdutoDto) {
    await this.buscarPorId(id);
    return this.prisma.produto.update({ where: { id }, data: dto });
  }

  async remover(id: string) {
    await this.buscarPorId(id);
    return this.prisma.produto.update({ where: { id }, data: { ativo: false } });
  }
}

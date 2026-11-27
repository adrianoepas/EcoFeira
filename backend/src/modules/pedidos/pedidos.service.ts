import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CriarPedidoDto } from './dto/criar-pedido.dto';

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  async criar(usuarioId: string, dto: CriarPedidoDto) {
    // Valida produtos e calcula total
    let total = 0;
    const itensValidados = [];

    for (const item of dto.itens) {
      const produto = await this.prisma.produto.findUnique({ where: { id: item.produtoId } });
      if (!produto || !produto.ativo) {
        throw new BadRequestException(`Produto ${item.produtoId} não disponível`);
      }
      if (produto.estoque < item.quantidade) {
        throw new BadRequestException(`Estoque insuficiente para ${produto.nome}`);
      }
      const subtotal = Number(produto.preco) * item.quantidade;
      total += subtotal;
      itensValidados.push({ produtoId: item.produtoId, quantidade: item.quantidade, precoUnit: produto.preco });
    }

    return this.prisma.pedido.create({
      data: {
        usuarioId,
        total,
        enderecoEntrega: dto.enderecoEntrega,
        itens: { create: itensValidados },
      },
      include: { itens: { include: { produto: true } } },
    });
  }

  async listarPorUsuario(usuarioId: string) {
    return this.prisma.pedido.findMany({
      where: { usuarioId },
      include: { itens: { include: { produto: { select: { nome: true, imagem: true } } } } },
      orderBy: { criadoEm: 'desc' },
    });
  }

  async buscarPorId(id: string, usuarioId: string) {
    const pedido = await this.prisma.pedido.findFirst({
      where: { id, usuarioId },
      include: { itens: { include: { produto: true } }, pagamento: true },
    });
    if (!pedido) throw new NotFoundException('Pedido não encontrado');
    return pedido;
  }
}

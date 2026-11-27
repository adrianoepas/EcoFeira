import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PagamentosService {
  constructor(private prisma: PrismaService) {}

  async iniciarPagamento(pedidoId: string) {
    const pedido = await this.prisma.pedido.findUnique({ where: { id: pedidoId } });
    if (!pedido) throw new NotFoundException('Pedido não encontrado');

    // Integração Stripe seria feita aqui
    const pagamento = await this.prisma.pagamento.create({
      data: {
        pedidoId,
        valor: pedido.total,
        status: 'PENDENTE',
        metodoPagamento: 'STRIPE',
      },
    });

    return {
      pagamentoId: pagamento.id,
      valor: pagamento.valor,
      // Em produção: retornar clientSecret do Stripe
      clientSecret: 'stripe_client_secret_aqui',
      mensagem: 'Integração Stripe pronta para configurar com chave real',
    };
  }

  async confirmarPagamento(pagamentoId: string) {
    const pagamento = await this.prisma.pagamento.update({
      where: { id: pagamentoId },
      data: { status: 'APROVADO' },
    });

    await this.prisma.pedido.update({
      where: { id: pagamento.pedidoId },
      data: { status: 'CONFIRMADO' },
    });

    return pagamento;
  }
}

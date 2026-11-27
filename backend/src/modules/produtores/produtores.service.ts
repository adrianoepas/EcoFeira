import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CriarProdutorDto } from './dto/criar-produtor.dto';

@Injectable()
export class ProdutoresService {
  constructor(private prisma: PrismaService) {}

  async criar(usuarioId: string, dto: CriarProdutorDto) {
    return this.prisma.produtor.create({
      data: { ...dto, usuarioId },
    });
  }

  async listar(cidade?: string) {
    return this.prisma.produtor.findMany({
      where: { ativo: true, ...(cidade && { cidade }) },
      include: {
        produtos: { where: { ativo: true }, take: 5 },
        _count: { select: { produtos: true } },
      },
    });
  }

  async buscarPorId(id: string) {
    const produtor = await this.prisma.produtor.findUnique({
      where: { id },
      include: { produtos: { where: { ativo: true } } },
    });
    if (!produtor) throw new NotFoundException('Produtor não encontrado');
    return produtor;
  }
}

import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProdutosService } from './produtos.service';
import { CriarProdutoDto } from './dto/criar-produto.dto';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsuarioAtual } from '../../common/decorators/usuario-atual.decorator';
import { Categoria } from '@prisma/client';

@ApiTags('produtos')
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar produtos (catálogo geolocalizado)' })
  @ApiQuery({ name: 'categoria', enum: Categoria, required: false })
  @ApiQuery({ name: 'cidade', required: false })
  listar(
    @Query('categoria') categoria?: Categoria,
    @Query('cidade') cidade?: string,
  ) {
    return this.produtosService.listar(categoria, cidade);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar produto por ID' })
  buscarPorId(@Param('id') id: string) {
    return this.produtosService.buscarPorId(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar produto (apenas produtores)' })
  criar(@UsuarioAtual() usuario: any, @Body() dto: CriarProdutoDto) {
    return this.produtosService.criar(usuario.id, dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar produto' })
  atualizar(@Param('id') id: string, @Body() dto: AtualizarProdutoDto) {
    return this.produtosService.atualizar(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover produto (soft delete)' })
  remover(@Param('id') id: string) {
    return this.produtosService.remover(id);
  }
}

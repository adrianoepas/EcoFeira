import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProdutoresService } from './produtores.service';
import { CriarProdutorDto } from './dto/criar-produtor.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsuarioAtual } from '../../common/decorators/usuario-atual.decorator';

@ApiTags('produtores')
@Controller('produtores')
export class ProdutoresController {
  constructor(private readonly produtoresService: ProdutoresService) {}

  @Get()
  @ApiOperation({ summary: 'Listar produtores' })
  listar(@Query('cidade') cidade?: string) {
    return this.produtoresService.listar(cidade);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver perfil do produtor' })
  buscarPorId(@Param('id') id: string) {
    return this.produtoresService.buscarPorId(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cadastrar como produtor' })
  criar(@UsuarioAtual() usuario: any, @Body() dto: CriarProdutorDto) {
    return this.produtoresService.criar(usuario.id, dto);
  }
}

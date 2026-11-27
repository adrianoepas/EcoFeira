import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PedidosService } from './pedidos.service';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsuarioAtual } from '../../common/decorators/usuario-atual.decorator';

@ApiTags('pedidos')
@Controller('pedidos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo pedido (checkout)' })
  criar(@UsuarioAtual() usuario: any, @Body() dto: CriarPedidoDto) {
    return this.pedidosService.criar(usuario.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar meus pedidos' })
  listar(@UsuarioAtual() usuario: any) {
    return this.pedidosService.listarPorUsuario(usuario.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalhar pedido' })
  detalhar(@Param('id') id: string, @UsuarioAtual() usuario: any) {
    return this.pedidosService.buscarPorId(id, usuario.id);
  }
}

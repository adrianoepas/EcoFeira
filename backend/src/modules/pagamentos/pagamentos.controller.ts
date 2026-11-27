import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PagamentosService } from './pagamentos.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('pagamentos')
@Controller('pagamentos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PagamentosController {
  constructor(private readonly pagamentosService: PagamentosService) {}

  @Post(':pedidoId/iniciar')
  @ApiOperation({ summary: 'Iniciar pagamento via Stripe' })
  iniciar(@Param('pedidoId') pedidoId: string) {
    return this.pagamentosService.iniciarPagamento(pedidoId);
  }

  @Post(':id/confirmar')
  @ApiOperation({ summary: 'Confirmar pagamento' })
  confirmar(@Param('id') id: string) {
    return this.pagamentosService.confirmarPagamento(id);
  }
}

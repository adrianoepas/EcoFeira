import { IsString, IsArray, ValidateNested, IsUUID, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ItemPedidoDto {
  @ApiProperty()
  @IsUUID()
  produtoId: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  quantidade: number;
}

export class CriarPedidoDto {
  @ApiProperty({ type: [ItemPedidoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];

  @ApiProperty({ example: 'Rua das Flores, 123, São Paulo - SP' })
  @IsString()
  enderecoEntrega: string;
}

import {
  IsString, IsNumber, IsEnum, IsOptional, Min, IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Categoria } from '@prisma/client';

export class CriarProdutoDto {
  @ApiProperty({ example: 'Tomate Cereja Orgânico' })
  @IsString()
  nome: string;

  @ApiPropertyOptional({ example: 'Tomates cultivados sem agrotóxicos' })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty({ example: 12.9 })
  @IsNumber()
  @Min(0)
  preco: number;

  @ApiProperty({ example: 'kg' })
  @IsString()
  unidade: string;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(0)
  estoque: number;

  @ApiProperty({ enum: Categoria })
  @IsEnum(Categoria)
  categoria: Categoria;

  @ApiPropertyOptional({ example: 'https://...' })
  @IsOptional()
  @IsString()
  imagem?: string;
}

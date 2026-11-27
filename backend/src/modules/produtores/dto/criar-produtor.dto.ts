import { IsString, IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CriarProdutorDto {
  @ApiProperty({ example: 'Sítio Verde Vivo' })
  @IsString()
  nomeFantasia: string;

  @ApiProperty({ example: '123.456.789-00' })
  @IsString()
  cpfCnpj: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  certificacaoOrganica?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numeroCertificacao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({ example: 'Brasília' })
  @IsString()
  cidade: string;

  @ApiProperty({ example: 'DF' })
  @IsString()
  estado: string;
}

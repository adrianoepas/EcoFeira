import { Module } from '@nestjs/common';
import { ProdutoresController } from './produtores.controller';
import { ProdutoresService } from './produtores.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProdutoresController],
  providers: [ProdutoresService],
  exports: [ProdutoresService],
})
export class ProdutoresModule {}

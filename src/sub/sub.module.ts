import { Module } from '@nestjs/common';
import { SubService } from './sub.service';
import { SubController } from './sub.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [SubController],
  providers: [SubService],
  imports:[PrismaModule]
})
export class SubModule {}

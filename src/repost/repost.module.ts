import { Module } from '@nestjs/common';
import { RepostService } from './repost.service';
import { RepostController } from './repost.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [RepostController],
  providers: [RepostService],
    imports:[PrismaModule]
})
export class RepostModule {}

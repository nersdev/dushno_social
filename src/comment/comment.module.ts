import { Module } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentGateway } from './comment.gateway';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  providers: [CommentGateway, CommentService],
  imports:[PrismaModule]
})
export class CommentModule {}

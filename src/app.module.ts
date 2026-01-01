import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { FilesModule } from './files/files.module';
import { PostModule } from './post/post.module';
import { LikeModule } from './like/like.module';
import { RepostModule } from './repost/repost.module';
import { SubModule } from './sub/sub.module';
import { MessagesModule } from './messages/messages.module';
import { ChatModule } from './chat/chat.module';
import { CommentModule } from './comment/comment.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [UserModule, PrismaModule,FilesModule, PostModule, LikeModule, RepostModule, SubModule, CommentModule, ChatModule, MessagesModule,
    ConfigModule.forRoot({
      isGlobal: true, // Теперь ConfigService будет доступен везде автоматически!
    }),PrismaModule
  ],
})
export class AppModule {}

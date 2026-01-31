import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AtStrategy } from './strategy/at.strategy';
import { RtStrategy } from './strategy/rt.strategy';
import { JwtModule } from '@nestjs/jwt';
import { RtCookieStrategy } from './strategy/rt-cookie.strategy';

@Module({
  controllers: [UserController],
  providers: [UserService,AtStrategy,RtStrategy,RtCookieStrategy],
  imports:[PrismaModule, JwtModule.register({})]
})
export class UserModule {}   
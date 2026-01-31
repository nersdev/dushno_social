import { Injectable } from '@nestjs/common';
import { CreateChatDto } from './dto/create-chat.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateChatDto) {
    const existingChat = await this.prisma.chat.findFirst({
      where: {
        OR: [
          { authorId: dto.authorId, friendId: dto.friendId },
          { authorId: dto.friendId, friendId: dto.authorId },
        ],
      },
      include: {
        messages: true,
        author: true, 
        friend: true, 
      },
    });

    if (existingChat) {
      return existingChat; 
    }

    return await this.prisma.chat.create({
      data: {
        authorId: dto.authorId,
        friendId: dto.friendId,
      },
      include: {
        messages: true,
        author: true,
        friend: true,
      },
    });
  }

  async findAll(authorId: number) {
    return await this.prisma.chat.findMany({
      where: {
        OR: [{ authorId: authorId }, { friendId: authorId }],
      },
      include: {
        author: true, 
        friend: true, 
        messages: true
      },
    });
  }
}
import { Injectable } from '@nestjs/common';
import { CreateChatDto } from './dto/create-chat.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateChatDto) {
    // 1. Сначала ищем: может такой чат уже есть?
    // Проверяем в обе стороны (Я -> Друг ИЛИ Друг -> Я)
    const existingChat = await this.prisma.chat.findFirst({
      where: {
        OR: [
          { authorId: dto.authorId, friendId: dto.friendId },
          { authorId: dto.friendId, friendId: dto.authorId },
        ],
      },
      include: {
        messages: true,
        author: true, // ВАЖНО для отображения аватарок и ников
        friend: true, // ВАЖНО
      },
    });

    if (existingChat) {
      return existingChat; // Если есть — возвращаем его, не создаем новый
    }

    // 2. Если нет — создаем новый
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
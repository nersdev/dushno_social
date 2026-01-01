import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  // 1. Создание сообщения
  async create(dto: CreateMessageDto) {
    return await this.prisma.message.create({
      data: {
        text: dto.text,
        chatId: dto.chatId,
        authorId: dto.authorId,
        friendId: dto.friendId
      },
      // include — это критически важно
      // Мы сразу подтягиваем автора, чтобы на фронте отобразить его ник и аватарку
      include: {
        author: {
          select: {
            id: true,
            nick: true,
            avatar: true,
          },
        },
        friend:true
      },
    });
  }

  // 2. Получение всех сообщений конкретного чата
  async findAllByChat(chatId: number) {
    return await this.prisma.message.findMany({
      where: { chatId },
      include: {
        author: {
          select: {
            nick: true,
            avatar: true,
          },
        },
        friend:true
      },
    });
  }

  async getMess(payload: { chatId: number }){
      return  await this.prisma.message.findMany({ 
        where: { chatId: payload.chatId } 
      });
  }
}
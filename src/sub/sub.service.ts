import { Injectable } from '@nestjs/common';
import { CreateSubDto } from './dto/create-sub.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SubService {
  constructor(private prisma: PrismaService) {}

  async createOrDel(userId: number, dto: CreateSubDto) {
    const sub = await this.prisma.sub.findFirst({
      where: {
        subscriberId: userId,
        bloggerId: dto.bloggerId,
      },
    });

    if (!sub) {
      await this.prisma.sub.create({
        data: {
          subscriberId: userId,
          bloggerId: dto.bloggerId,
        },
      });
      return { message: "plus", isSubscribed: true };
    }

    await this.prisma.sub.delete({
      where: { id: sub.id },
    });
    return { message: "minus", isSubscribed: false };
  }

  async getSubscriptionStatus(userId: number, bloggerId: number) {
    const sub = await this.prisma.sub.findFirst({
      where: {
        subscriberId: userId,
        bloggerId: bloggerId,
      },
    });

    return !!sub;
  }

  async getInfo(dto: CreateSubDto) {
    return await this.prisma.sub.count({
      where: {
        bloggerId: dto.bloggerId,
      },
    });
  }
}
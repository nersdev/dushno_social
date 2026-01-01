import { Injectable } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CommentService {
  constructor(private prisma:PrismaService){}


  async create(createCommentDto: CreateCommentDto) {
    let comment = await this.prisma.comment.create({data:createCommentDto,include:{author:true}})
    return comment
  }

  async findAll(postId:number) {
    return await this.prisma.comment.findMany({where:{postId},include:{author:true}})
  }

  async count(postId:number){
    return await this.prisma.comment.count({where:{postId}})
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class LikeService {
    constructor(private prisma:PrismaService){}
    async createOrDel(userId:number, postId:number){
        let like = await this.prisma.like.findFirst({where:{authorId:userId,postId},include:{author:true,post:true}})
        if(!like){
            like = await this.prisma.like.create({data:{authorId:userId,postId},include:{author:true,post:true}})
            return {mess:'plus'}
        }
        await this.prisma.like.delete({where:{id:like.id}})
        return {mess:"minus"}
    }

    async status(userId:number, postId:number){
        let status = await this.prisma.like.findFirst({where:{authorId:userId,postId}})
        if(status){
            return true
        }else {
            return false
        }
    }
}

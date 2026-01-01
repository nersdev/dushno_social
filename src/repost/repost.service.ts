import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RepostService {
    constructor(private prisma:PrismaService){}
        async createOrDel(userId:number, postId:number){
            let repost = await this.prisma.repost.findFirst({where:{authorId:userId,postId},include:{author:true,post:true}})
            if(!repost){
                repost = await this.prisma.repost.create({data:{authorId:userId,postId},include:{author:true,post:true}})
                return {mess:'plus'}
            }
            await this.prisma.repost.delete({where:{id:repost.id}})
            return {mess:"minus"}
    }

    async status(userId:number, postId:number){
        let status = await this.prisma.repost.findFirst({where:{authorId:userId,postId}})
        if(status){
            return true
        }else {
            return false
        }
    }
}

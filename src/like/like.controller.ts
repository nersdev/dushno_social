import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { LikeService } from './like.service';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Controller('like')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @UseGuards(AuthGuard('jwt-at'))
  @Post()
  async createOrDel(@Req() req:Request, @Body() dto:{postId:number}){
    let user = req.user 
    if(!user) throw new UnauthorizedException('createOrDel')
    return await this.likeService.createOrDel(user['sub'],dto.postId)
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('status')
  async status(@Req() req:Request, @Body() dto:{postId:number}){
    let user = req.user 
    if(!user) throw new UnauthorizedException('createOrDel')
    return await this.likeService.status(user['sub'],dto.postId)
  }

}

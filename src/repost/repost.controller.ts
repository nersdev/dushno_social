import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { RepostService } from './repost.service';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Controller('repost')
export class RepostController {
  constructor(private readonly repostService: RepostService) {}

  @UseGuards(AuthGuard('jwt-at'))
  @Post()
  async createOrDel(@Req() req:Request, @Body() dto:{postId:number}){
    let user = req.user
    if(!user) throw new UnauthorizedException('createOrDel')
    return await this.repostService.createOrDel(user['sub'],dto.postId)
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('status')
  async status(@Req() req:Request, @Body() dto:{postId:number}){
    let user = req.user 
    if(!user) throw new UnauthorizedException('createOrDel')
    return await this.repostService.status(user['sub'],dto.postId)
  }
}

import { Controller, Get, Post, Body, Param, UseGuards, Req, UnauthorizedException, ParseIntPipe } from '@nestjs/common';
import { SubService } from './sub.service';
import { CreateSubDto } from './dto/create-sub.dto';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Controller('sub')
export class SubController {
  constructor(private readonly subService: SubService) {}

  @UseGuards(AuthGuard('jwt-at'))
  @Post()
  async createOrDel(@Req() req: Request, @Body() dto: CreateSubDto) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('User not found');
    
    return await this.subService.createOrDel(user['sub'], dto);
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Get('status/:bloggerId') 
  async getStatus(@Req() req: Request, @Param('bloggerId', ParseIntPipe) bloggerId: number) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('User not found');

    const isSubscribed = await this.subService.getSubscriptionStatus(user['sub'], bloggerId);
    
    return { isSubscribed };
  }

  @Post('getInfo')
  async getInfo(@Body() dto: CreateSubDto) {
    return await this.subService.getInfo(dto);
  }
}
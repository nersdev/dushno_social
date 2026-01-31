import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, Req, UnauthorizedException, UploadedFile } from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';

@Controller('post')
export class PostController {
  constructor(private readonly postService: PostService) {}


  @UseGuards(AuthGuard('jwt-at'))
  @UseInterceptors(FileInterceptor('file'))
  @Post('create')
  async create(@Req() req:Request, @Body() dto:CreatePostDto, @UploadedFile() file:Express.Multer.File){
    let user = req.user
    if(!user) throw new UnauthorizedException('post create req user')
    return await this.postService.create(dto,user['sub'],file)
  }

  @Get("get") 
  async get(){
    return await this.postService.getAll()
  }
}

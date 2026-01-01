import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException, UseInterceptors, UploadedFile, Put } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, ForSignIn } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('login')
  async login(@Body() dto:ForSignIn){
    return await this.userService.login(dto)
  }


  @Post('reg')
  async reg(@Body() dto:CreateUserDto){
    return await this.userService.reg(dto)
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post()
  async signOut(@Req() req:Request){
    let user = req.user 
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.signOut(user['sub'])
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('updateInfo')
  async updateInfo(@Req() req:Request,@Body() data: {nick:string,desc:string}){
    let user = req.user 
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.updateInfo(data,user['sub'])
  } 

  @UseGuards(AuthGuard('jwt-at'))
  @UseInterceptors(FileInterceptor('file'))
  @Put('ava')
  async updateAva(@Req() req:Request, @UploadedFile() file:Express.Multer.File){
    let user = req.user 
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.updateAva(file,user['sub'])
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Put('update')
  async update(@Req() req:Request, @Body() data:{nick:string,desc:string}){
    let user = req.user 
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.update(user['sub'],data.desc,data.nick)
  }

  @UseGuards(AuthGuard('jwt-rt'))
  @Post('refresh')
  async refresh(@Req() req:Request){
    let user = req.user
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.refresh(user['sub'],user['refreshToken'])
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Get('getmyprofile')
  async getmyprofile(@Req() req:Request){
    let user = req.user 
    if(!user) throw new UnauthorizedException('not req user')
    return await this.userService.getmyprofile(user['sub'])
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('getProfile')
  async getprofile(@Body() data:{id:number}){
    return await this.userService.getprofile(data.id)
  }

  @Get("getAllUsers2")
  async getAllUsers2(){
    return await this.userService.getAllUsers2()
  }
}

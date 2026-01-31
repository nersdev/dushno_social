import { Controller, Get, Post, Body, UseGuards, Req, UnauthorizedException, UseInterceptors, UploadedFile, Put, Res, InternalServerErrorException } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, ForSignIn } from './dto/create-user.dto';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('login')
  async login(@Body() dto: ForSignIn) {
    return await this.userService.login(dto);
  }

  @Post('reg')
  async reg(@Body() dto: CreateUserDto) {
    return await this.userService.reg(dto);
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post()
  async signOut(@Req() req: Request) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.signOut(user['sub']);
  } 

  @UseGuards(AuthGuard('jwt-at'))
  @Post('updateInfo')
  async updateInfo(@Req() req: Request, @Body() data: { nick: string; desc: string }) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.updateInfo(data, user['sub']);
  }

  @UseGuards(AuthGuard('jwt-at'))
  @UseInterceptors(FileInterceptor('file'))
  @Put('ava')
  async updateAva(@Req() req: Request, @UploadedFile() file: Express.Multer.File) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.updateAva(file, user['sub']);
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Put('update')
  async update(@Req() req: Request, @Body() data: { nick: string; desc: string }) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.update(user['sub'], data.desc, data.nick);
  }

  @UseGuards(AuthGuard('jwt-rt'))
  @Post('refresh')
  async refresh(@Req() req: Request) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.refresh(user['sub'], user['refreshToken']);
  }

  @Post('login-web')
  async loginWeb(@Body() dto: ForSignIn, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.userService.login(dto);

    if (!tokens || !tokens.refreshToken || !tokens.accessToken) {
    throw new InternalServerErrorException('Failed to generate tokens');
  }

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: false,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { accessToken: tokens.accessToken };
  }

  @Post('reg-web')
  async registerWeb(@Body() dto: CreateUserDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.userService.reg(dto);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: false,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { accessToken: tokens.accessToken };
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('logout-web')
  async logoutWeb(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');

    await this.userService.signOut(user['sub']);

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
    });

    res.clearCookie('accessToken', {
      httpOnly: false,
      secure: true,
      sameSite: 'lax',
    });

    return { message: 'Logout successful' };
  }

  @UseGuards(AuthGuard('jwt-rt-cookie'))
  @Post('refresh-web')
  async refreshWeb(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');

    const tokens = await this.userService.refresh(user['sub'], user['refreshToken']);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: false,
      secure: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { accessToken: tokens.accessToken };
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Get('getmyprofile')
  async getmyprofile(@Req() req: Request) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('not req user');
    return await this.userService.getmyprofile(user['sub']);
  }

  @UseGuards(AuthGuard('jwt-at'))
  @Post('getProfile')
  async getprofile(@Body() data: { id: number }) {
    return await this.userService.getprofile(data.id);
  }

  @Get('getAllUsers2')
  async getAllUsers2() {
    return await this.userService.getAllUsers2();
  }
}

import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto, ForSignIn } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { FilesService } from 'src/files/files.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private file: FilesService,
    private jwtService: JwtService,
  ) {}

  async getAllUsers2() {
    return await this.prisma.user.findMany({
      include: {
        subscriptions: true,
        subscribers: true,
        likes: true,
        reposts: true,
        comments: true,
        posts: true,
      },
    });
  }

  async login(dto: ForSignIn) {
    let user = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('login');
    let passMath = await bcrypt.compare(dto.password, user.passHash);
    if (!passMath) throw new UnauthorizedException('pass math');
    let tokens = await this.generateToken(user.id, user.email);
    let hashRt = await bcrypt.hash(tokens.refreshToken, 5);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { hashRt },
    });
    return tokens;
  }

  async getInfo(id: number) {
    return await this.prisma.user.findUnique({ where: { id } });
  }

  async getmyprofile(id: number) {
    return await this.prisma.user.findFirst({
      where: { id },
      include: {
        likes: { include: { post: {include: {likes:true,comments:true,reposts:true,author:true}}, author: true } },
        reposts: { include: { post: {include: {likes:true,comments:true,reposts:true,author:true}}, author: true } },
        comments: { include: { post: true, author: true } },
        posts: {include:{likes:true,reposts:true,comments:true,author:true}},
        subscribers: true,
        subscriptions: true
      },
    });
  }

async getprofile(id: number) {
  return await this.prisma.user.findFirst({
      where: { id },
      include: {
        likes: { include: { post: {include: {likes:true,comments:true,reposts:true,author:true}}, author: true } },
        reposts: { include: { post: {include: {likes:true,comments:true,reposts:true,author:true}}, author: true } },
        comments: { include: { post: true, author: true } },
        posts: {include:{likes:true,reposts:true,comments:true,author:true}},
        subscriptions: true,
        subscribers: true
      },
    });
}

  async updateAva(file: Express.Multer.File, id: number) {
      const uploadedFile = await this.file.uploadFile(file, 'avatars');

      if (!uploadedFile) {
        throw new BadRequestException('Файл аватара не предоставлен');
      }

      await this.prisma.user.update({
        where: { id },
        data: { avatar: uploadedFile.url },
      });

      return { mess: 'успешно' };
  }

  async update(id:number,desc:string,nick:string){
    await this.prisma.user.update({where:{
      id
    },data:{
      desc,
      nick
    }})
    return {mess:"успешно"}
  }

  async reg(dto: CreateUserDto) {
    let user = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });
    const { password, ...userData } = dto;
    if (user) throw new UnauthorizedException('reg');
    let passHash = await bcrypt.hash(dto.password, 5);
    user = await this.prisma.user.create({ data: { ...userData, passHash } });
    let tokens = await this.generateToken(user.id, user.email);
    let hashRt = await bcrypt.hash(tokens.refreshToken, 5);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { hashRt },
    });
    return tokens;
  }

  async refresh(userId: number, rt: string) {
    let user = await this.prisma.user.findFirst({ where: { id: userId } });
    if (!user?.hashRt) throw new UnauthorizedException('not hash rt');
    let rtMath = await bcrypt.compare(rt, user?.hashRt);
    if (!rtMath) throw new UnauthorizedException('rtmath');
    let tokens = await this.generateToken(user.id, user.email);
    let hashRt = await bcrypt.hash(tokens.refreshToken, 5);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { hashRt },
    });
    return tokens;
  }

  async updateInfo(data: { nick: string; desc: string }, id: number) {
    await this.prisma.user.update({ where: { id }, data: { ...data } });
    return { mess: 'succes' };
  }

  async signOut(id: number) {
    await this.prisma.user.update({
      where: { id },
      data: { hashRt: null },
    });
    return { mess: 'succes' };
  }

  private async generateToken(userId: number, email: string) {
    let payload = { sub: userId, email };
    let refreshToken = await this.jwtService.signAsync(payload, {
      secret: 'jwt-rt',
      expiresIn: '7d',
    });
    let accessToken = await this.jwtService.signAsync(payload, {
      secret: 'jwt-at',
      expiresIn: '15m',
    });
    return { refreshToken, accessToken };
  }
}

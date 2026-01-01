import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { FilesService } from 'src/files/files.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PostService {
  constructor(private file:FilesService, private prisma:PrismaService){}

  async create(dto: CreatePostDto, userId: number, file: Express.Multer.File) {
    const uploadResult = await this.file.uploadFile(file);
    const imgUrl = uploadResult ? uploadResult.url : null;

    return await this.prisma.post.create({
        data: {
            text: dto.text,    // Передаем только текст
            img: imgUrl,       // Наша ссылка на S3
            authorId: userId,  // ID автора
            // Больше ничего лишнего сюда не попадет
        }
    });
}

  async getAll(){
    return this.prisma.post.findMany({include:{likes:true,reposts:true,comments:true,author:true}})
  }
}

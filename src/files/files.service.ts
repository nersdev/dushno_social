import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    this.bucketName = this.configService.getOrThrow('AWS_BUCKET_NAME');
    this.s3Client = new S3Client({
      region: 'eu-north-1',
      credentials: {
        accessKeyId: this.configService.getOrThrow('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow('AWS_SECRET_ACCESS_KEY'),
      },
    });
  }

  /**
   * @param file - файл из Multer
   * @param folder - папка на S3 (напр. 'avatars', 'chat')
   * @returns ключ файла (key) и публичную ссылку (url)
   */
async uploadFile(file: Express.Multer.File, folder: string = 'general') {
  if (!file) return null; 
  const safeName = file.originalname
    .replace(/[^a-zA-Z0-9.\-_]/g, '_'); // Заменяем всё "плохое" на подчеркивание
  const fileName = `${folder}/${uuidv4()}-${safeName}`;

  try {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileName, // Ключ в S3 будет без решеток
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return {
      key: fileName,
      url: `https://${this.bucketName}.s3.eu-north-1.amazonaws.com/${fileName}`,
    };
  } catch (e) {
    console.error(e);
    throw new InternalServerErrorException('Ошибка S3');
  }
}

  /**
   * @param key - ключ файла (напр. "avatars/uuid-file.jpg")
   */
  async deleteFile(key: string) {
    if (!key) return; // Если ключа нет, ничего не делаем

    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
      );
    } catch (e) {
      console.error('Ошибка удаления файла:', e);
    } 
  }
}
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    // Инициализация S3 один раз при старте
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
   * Универсальный метод загрузки
   * @param file - файл из Multer
   * @param folder - папка на S3 (напр. 'avatars', 'chat')
   * @returns ключ файла (key) и публичную ссылку (url)
   */
  async uploadFile(file: Express.Multer.File, folder: string = 'general') {
    // 1. Сначала проверка!
    if (!file) return null; 

    const fileName = `${folder}/${uuidv4()}-${file.originalname}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      return {
        key: fileName,
        // Для региона eu-north-1 лучше указывать регион в URL, чтобы избежать 301 Redirect
        url: `https://${this.bucketName}.s3.eu-north-1.amazonaws.com/${fileName}`,
      };
    } catch (e) {
      console.error(e);
      throw new InternalServerErrorException('Ошибка S3');
    }
}

  /**
   * Удаление файла (если юзер сменил аватарку, старую надо удалить)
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
      // Не выкидываем ошибку, чтобы не ломать основной процесс (например, удаление юзера)
    }
  }
}
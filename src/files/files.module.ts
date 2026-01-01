import { Module, Global } from '@nestjs/common';
import { FilesService } from './files.service';
import { ConfigModule } from '@nestjs/config';

@Global() // <--- МАГИЯ. Теперь этот модуль виден во всем приложении
@Module({
  providers: [FilesService],
  exports: [FilesService],
  imports:[ConfigModule] // Обязательно экспортируем сервис наружу
})
export class FilesModule {}
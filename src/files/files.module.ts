import { Module, Global } from '@nestjs/common';
import { FilesService } from './files.service';
import { ConfigModule } from '@nestjs/config';

@Global()
@Module({
  providers: [FilesService],
  exports: [FilesService],
  imports:[ConfigModule] 
})
export class FilesModule {}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsModule } from '../settings/settings.module';
import { NewsPost } from './entities/news-post.entity';
import { NewsController } from './news.controller';
import { NewsService } from './news.service';

@Module({
  imports: [TypeOrmModule.forFeature([NewsPost]), SettingsModule],
  controllers: [NewsController],
  providers: [NewsService],
})
export class NewsModule {}

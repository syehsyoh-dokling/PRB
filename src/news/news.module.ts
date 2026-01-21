import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsModule } from '../settings/settings.module';
import { NewsController } from './news.controller';
import { NewsService } from './news.service';
import { NewsPost } from './entities/news-post.entity';
import { NewsPolicy } from './news.policy';
import { PolicyRegistry } from '../common/policy/policy.registry';
import { PolicyGuard } from '../common/policy/policy.guard';

@Module({
  imports: [
    SettingsModule,
    TypeOrmModule.forFeature([NewsPost]),
  ],
  controllers: [NewsController],
  providers: [
    NewsService,
    NewsPolicy,
    PolicyRegistry,
    PolicyGuard,
  ],
})
export class NewsModule implements OnModuleInit {
  constructor(
    private readonly registry: PolicyRegistry,
    private readonly policy: NewsPolicy,
  ) {}

  onModuleInit() {
    this.registry.register('news', this.policy);
  }
}

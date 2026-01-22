import { UploadsPolicy } from './uploads/uploads.policy';
import { PolicyRegistry } from './common/policy/policy.registry';
import { HealthController } from './health.controller';
import { Module, OnModuleInit } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UploadsModule } from './uploads/uploads.module';
import { UploadsMetaModule } from './uploads-meta/uploads-meta.module';
import { UploadsMeta } from './uploads-meta/entities/uploads-meta.entity';

import { UsersModule } from './users/users.module';
import { User } from './users/entities/user.entity';

import { AuthModule } from './auth/auth.module';

import { AdminUsersController } from './admin/admin-users.controller';

import { SettingsModule } from './settings/settings.module';
import { NewsModule } from './news/news.module';
import { Setting } from './settings/entities/setting.entity';
import { NewsPost } from './news/entities/news-post.entity';

@Module({
  imports: [
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60, limit: 120 }] }),

    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST') ?? 'localhost',
        port: parseInt(config.get<string>('DB_PORT') ?? '3306', 10),
        username: config.get<string>('DB_USER') ?? 'prb_user',
        password: config.get<string>('DB_PASS') ?? 'prb_pass',
        database: config.get<string>('DB_NAME') ?? 'prb_db',
        entities: [UploadsMeta, User, Setting, NewsPost],
        synchronize: true, // LOCAL ONLY
      }),
    }),

    UploadsMetaModule,
    UploadsModule,

    UsersModule,
    AuthModule,
    SettingsModule,
    NewsModule,
  ],
  controllers: [AdminUsersController, HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly policyRegistry: PolicyRegistry, private readonly uploadsPolicy: UploadsPolicy) {}

  onModuleInit() {
    this.policyRegistry.register('uploads', this.uploadsPolicy);
  }
}











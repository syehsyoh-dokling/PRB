import { PolicyModule } from '../common/policy/policy.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadsMetaService } from './uploads-meta.service';
import { UploadsMetaController } from './uploads-meta.controller';
import { UploadsMeta } from './entities/uploads-meta.entity';

@Module({
  imports: [PolicyModule, TypeOrmModule.forFeature([UploadsMeta])],
  controllers: [UploadsMetaController],
  providers: [UploadsMetaService],
  exports: [TypeOrmModule, UploadsMetaService],
})
export class UploadsMetaModule {}


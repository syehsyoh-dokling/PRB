import { UploadsPolicy } from './uploads.policy';
import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';
import { UploadsMetaModule } from '../uploads-meta/uploads-meta.module';

@Module({
  imports: [UploadsMetaModule],
  controllers: [UploadsController],
  providers: [UploadsService, UploadsPolicy],
})
export class UploadsModule {}


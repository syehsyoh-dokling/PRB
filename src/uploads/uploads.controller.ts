import { Body, Controller, Post } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@Controller('uploads')
@UseGuards(JwtAuthGuard, PolicyGuard)
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('presign')
    @Policy('uploads','presign')
  async presign(@Body() body: { objectName: string; expiresSeconds?: number }) {
    return this.uploads.presignPut(body.objectName, body.expiresSeconds ?? 900);
  }

  @Post('complete')
    @Policy('uploads','complete')
  async complete(@Body() body: { objectName: string; uploadedBy?: string }) {
    return this.uploads.complete(body.objectName, body.uploadedBy ?? null);
  }
}




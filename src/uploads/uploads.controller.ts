import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PolicyGuard } from '../common/guards/policy.guard';
import { Policy } from '../common/policy/policy.decorator';
import { UploadsService } from './uploads.service';

@Controller('uploads')
@UseGuards(JwtAuthGuard, PolicyGuard)
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('presign')
  @Policy('uploads', 'presign')
  async presign(@Body() body: { objectName: string; expiresSeconds?: number }) {
    return this.uploads.presignPut(body.objectName, body.expiresSeconds ?? 900);
  }

  @Post('complete')
  @Policy('uploads', 'complete')
  async complete(@Body() body: { objectName: string; uploadedBy?: string }) {
    return this.uploads.complete(body.objectName, body.uploadedBy ?? null);
  }
}

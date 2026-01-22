 param($m) $m.Value + " param($m) $m.Value + "import { Policy } from '../common/policy/policy.decorator';`r`n" @UseGuards(JwtAuthGuard, PolicyGuard)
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






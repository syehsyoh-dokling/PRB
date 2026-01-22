import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import { UploadsMetaService } from '../uploads-meta/uploads-meta.service';

@Injectable()
export class UploadsService {
  private readonly minio: Client;
  private readonly bucket: string;

  constructor(
    private readonly config: ConfigService,
    private readonly meta: UploadsMetaService,
  ) {
    const endPoint = this.config.get<string>('MINIO_ENDPOINT') ?? 'localhost';
    const port = parseInt(this.config.get<string>('MINIO_PORT') ?? '9000', 10);
    const useSSL = (this.config.get<string>('MINIO_USE_SSL') ?? 'false') === 'true';
    const accessKey = this.config.get<string>('MINIO_ACCESS_KEY') ?? '';
    const secretKey = this.config.get<string>('MINIO_SECRET_KEY') ?? '';
    this.bucket = this.config.get<string>('MINIO_BUCKET') ?? 'prb';

    this.minio = new Client({ endPoint, port, useSSL, accessKey, secretKey });
  }

  async presignPut(objectName: string, expiresSeconds = 900): Promise<{ bucket: string; objectName: string; url: string; expiresSeconds: number }> {
    const url = await this.minio.presignedPutObject(this.bucket, objectName, expiresSeconds);
    return { bucket: this.bucket, objectName, url, expiresSeconds };
  }

  async complete(objectName: string, uploadedBy?: string | null) {
    const stat = await this.minio.statObject(this.bucket, objectName);

    const etag = (stat as any).etag ?? null;
    const size = typeof (stat as any).size === 'number' ? String((stat as any).size) : null;
    const contentType = (stat as any).metaData?.['content-type'] ?? null;

    return this.meta.createIdempotent({
      bucket: this.bucket,
      objectName,
      etag,
      size,
      contentType,
      uploadedBy: uploadedBy ?? null,
    } as any);
  }
}


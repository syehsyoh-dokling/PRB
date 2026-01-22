import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Client } from 'minio';
import { Not, Repository } from 'typeorm';
import { CreateUploadsMetaDto } from './dto/create-uploads-meta.dto';
import { UpdateUploadsMetaDto } from './dto/update-uploads-meta.dto';
import { UploadsMeta } from './entities/uploads-meta.entity';

@Injectable()
export class UploadsMetaService {
  private readonly minio: Client;
  private readonly defaultBucket: string;

  constructor(
    @InjectRepository(UploadsMeta)
    private readonly repo: Repository<UploadsMeta>,
    private readonly config: ConfigService,
  ) {
    const endPoint = this.config.get<string>('MINIO_ENDPOINT') ?? 'localhost';
    const port = parseInt(this.config.get<string>('MINIO_PORT') ?? '9000', 10);
    const useSSL = (this.config.get<string>('MINIO_USE_SSL') ?? 'false') === 'true';
    const accessKey = this.config.get<string>('MINIO_ACCESS_KEY') ?? '';
    const secretKey = this.config.get<string>('MINIO_SECRET_KEY') ?? '';
    this.defaultBucket = this.config.get<string>('MINIO_BUCKET') ?? 'prb';

    this.minio = new Client({ endPoint, port, useSSL, accessKey, secretKey });
  }

  async findByBucketAndObjectName(bucket: string, objectName: string) {
    return this.repo.findOne({ where: { bucket, objectName } as any });
  }

  async createIdempotent(dto: CreateUploadsMetaDto) {
    const bucket = (dto as any).bucket || this.defaultBucket;
    const objectName = (dto as any).objectName;

    const existing = await this.findByBucketAndObjectName(bucket, objectName);
    if (existing) return existing;

    try {
      const entity = this.repo.create(dto as any);
      return await this.repo.save(entity);
    } catch (err: any) {
      const code = err?.code || err?.errno || err?.name;
      const msg = String(err?.message || '');
      const isDup = code === '23505' || code === 1062 || msg.includes('duplicate') || msg.includes('Duplicate');
      if (isDup) {
        const again = await this.findByBucketAndObjectName(bucket, objectName);
        if (again) return again;
      }
      throw err;
    }
  }

  async create(dto: CreateUploadsMetaDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' as any } });
  }

  async findOne(id: string) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('Upload not found');
    return found;
  }

  async update(id: string, dto: UpdateUploadsMetaDto) {
    await this.repo.update({ id }, dto as any);
    return this.findOne(id);
  }

  async remove(id: string) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('Upload not found');

    // Safety: kalau masih ada metadata lain yang menunjuk object yang sama, jangan hapus object di MinIO.
    const bucket = (found as any).bucket || this.defaultBucket;
    const objectName = (found as any).objectName;

    const otherRefs = await this.repo.count({
      where: {
        bucket,
        objectName,
        id: Not(id),
      } as any,
    });

    if (otherRefs === 0) {
      try {
        await this.minio.removeObject(bucket, objectName);
      } catch (err: any) {
        // Kalau object memang sudah tidak ada di MinIO, lanjut delete metadata saja.
        const code = err?.code || err?.name;
        const msg = String(err?.message || '');
        const notFound =
          code === 'NoSuchKey' ||
          code === 'NotFound' ||
          msg.includes('NoSuchKey') ||
          msg.includes('not exist') ||
          msg.includes('Not Found');

        if (!notFound) throw err;
      }
    }

    await this.repo.delete({ id });
    return { deleted: true, id };
  }
}


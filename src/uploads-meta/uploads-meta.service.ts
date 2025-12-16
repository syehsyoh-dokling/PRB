import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUploadsMetaDto } from './dto/create-uploads-meta.dto';
import { UpdateUploadsMetaDto } from './dto/update-uploads-meta.dto';
import { UploadsMeta } from './entities/uploads-meta.entity';

@Injectable()
export class UploadsMetaService {
  constructor(
    @InjectRepository(UploadsMeta)
    private readonly repo: Repository<UploadsMeta>,
  ) {}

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
    await this.repo.delete({ id });
    return { deleted: true, id };
  }
}

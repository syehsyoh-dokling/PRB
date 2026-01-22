import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ArticleEntity } from "./entities/article.entity";
import { CreateArticleDto } from "./dto/create-article.dto";
import { UpdateArticleDto } from "./dto/update-article.dto";

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly repo: Repository<ArticleEntity>,
  ) {}

  async create(dto: CreateArticleDto) {
    const row = this.repo.create({
      title_id: dto.title_id,
      content_id: dto.content_id,
      title_en: dto.title_en ?? null,
      content_en: dto.content_en ?? null,
      status: dto.status ?? undefined,
    });
    return this.repo.save(row);
  }

  async findAll() {
    return this.repo.find({ order: { updated_at: "DESC" } });
  }

  async findOne(id: string) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException("Article not found");
    return row;
  }

  async update(id: string, dto: UpdateArticleDto) {
    const row = await this.findOne(id);
    if (dto.title_id !== undefined) row.title_id = dto.title_id;
    if (dto.content_id !== undefined) row.content_id = dto.content_id;
    if (dto.title_en !== undefined) row.title_en = dto.title_en ?? null;
    if (dto.content_en !== undefined) row.content_en = dto.content_en ?? null;
    if (dto.status !== undefined) row.status = dto.status;
    return this.repo.save(row);
  }

  async remove(id: string) {
    const row = await this.findOne(id);
    await this.repo.remove(row);
    return { success: true };
  }
}

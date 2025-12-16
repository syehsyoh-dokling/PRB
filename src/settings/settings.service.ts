import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './entities/setting.entity';

@Injectable()
export class SettingsService {
  constructor(@InjectRepository(Setting) private readonly repo: Repository<Setting>) {}

  async getAll() {
    const rows = await this.repo.find();
    const out: Record<string, string> = {};
    for (const r of rows) out[r.key] = r.value;
    return out;
  }

  async get(key: string) {
    const row = await this.repo.findOne({ where: { key } });
    return row?.value ?? null;
  }

  async set(key: string, value: string) {
    await this.repo.save({ key, value });
    return { key, value };
  }

  async ensureDefaults() {
    const defaults: Record<string, string> = {
      auto_approve_news: 'false',
      auto_translate_news: 'false',
    };

    for (const [k, v] of Object.entries(defaults)) {
      const exists = await this.repo.findOne({ where: { key: k } });
      if (!exists) await this.repo.save({ key: k, value: v });
    }
  }
}

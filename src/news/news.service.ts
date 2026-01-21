import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SettingsService } from '../settings/settings.service';
import { NewsPost } from './entities/news-post.entity';
import { NewsStatus } from './news-status.enum';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(NewsPost) private readonly repo: Repository<NewsPost>,
    private readonly settings: SettingsService,
  ) {}

  private async translateToEnglish(input: { title_id: string; content_id: string }): Promise<{ title_en: string; content_en: string } | null> {
    const apiKey = process.env.OPENAI_API_KEY;
console.log('[news.translate] apiKey_present=', Boolean(apiKey), 'model=', (process.env.OPENAI_MODEL ?? 'gpt-4o-mini'));
if (!apiKey) return null;

    const payload = {
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a translator. Translate Indonesian news title and content into natural English. Return STRICT JSON only: {"title_en":"...","content_en":"..."} with no extra text.',
        },
        { role: 'user', content: JSON.stringify({ title_id: input.title_id, content_id: input.content_id }) },
      ],
      temperature: 0.2,
    };

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      console.warn('[news.translate] OpenAI request failed', { status: res.status, statusText: res.statusText, body: errTxt.slice(0, 500) });
      return null;
    }

    const data: any = await res.json();
    const txt = data?.choices?.[0]?.message?.content ?? '';

    try {
      const parseAny = (s: string) => JSON.parse(s);
      let j: any = null;
      try {
        j = parseAny(txt);
      } catch {
        const start = txt.indexOf('{');
        const end = txt.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
          const sliced = txt.slice(start, end + 1);
          j = parseAny(sliced);
        }
      }

      if (!j?.title_en || !j?.content_en) return null;
      return { title_en: String(j.title_en), content_en: String(j.content_en) };
    } catch {
      console.warn('[news.translate] invalid JSON from model', { sample: String(txt).slice(0, 300) });
      return null;
    }
  }

  async listPublished() {
    // latest per (title_id + content_id), only published
    return this.repo
      .createQueryBuilder('n')
      .where('n.status = :st', { st: NewsStatus.PUBLISHED })
      .distinctOn(['n.title_id', 'n.content_id'])
      .orderBy('n.title_id', 'ASC')
      .addOrderBy('n.content_id', 'ASC')
      .addOrderBy('n.updated_at', 'DESC')
      .take(50)
      .getMany();
  }


  async listByStatus(status: string) {
    return this.repo.find({
      where: { status } as any,
      order: { updated_at: 'DESC' } as any,
      take: 50,
    } as any);
  }

  async getPublished(id: string) {
    return this.repo.findOne({ where: { id, status: NewsStatus.PUBLISHED } as any });
  }

  async createDraft(user: any, dto: { title_id: string; content_id: string }) {
    const post = this.repo.create({
      title_id: dto.title_id,
      content_id: dto.content_id,
      status: NewsStatus.DRAFT,
      created_by: user.id,
    });
    return this.repo.save(post);
  }

  async updateDraft(user: any, id: string, dto: Partial<{ title_id: string; content_id: string; title_en?: string; content_en?: string }>) {
    const post = await this.repo.findOne({ where: { id } as any });
    if (!post) throw new NotFoundException('news not found');

    const role = String(user?.role || '').toLowerCase();
    const isOwner = post.created_by === user.id;

    // Member: only own draft; Admin/Superadmin: can edit (you can tighten later).
    if (role === 'member' && !isOwner) throw new ForbiddenException();
    if (post.status !== NewsStatus.DRAFT) throw new BadRequestException('only draft can be edited');

    if (dto.title_id != null) post.title_id = dto.title_id;
    if (dto.content_id != null) post.content_id = dto.content_id;
    if (dto.title_en != null) post.title_en = dto.title_en;
    if (dto.content_en != null) post.content_en = dto.content_en;

    return this.repo.save(post);
  }

  async deleteDraft(user: any, id: string) {
    const post = await this.repo.findOne({ where: { id } as any });
    if (!post) throw new NotFoundException('news not found');

    const role = String(user?.role || '').toLowerCase();
    const isOwner = post.created_by === user.id;

    if (role === 'member' && !isOwner) throw new ForbiddenException();
    if (post.status !== NewsStatus.DRAFT) throw new BadRequestException('only draft can be deleted');

    await this.repo.delete({ id } as any);
    return { success: true };
  }

  async submit(user: any, id: string) {
    const post = await this.repo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('news not found');
    if (post.created_by !== user.id && !['admin','superadmin'].includes(String(user.role || '').toLowerCase())) throw new ForbiddenException();

    if (post.status !== NewsStatus.DRAFT) return post;

    const autoApprove = (await this.settings.get('auto_approve_news')) === 'true';
    post.status = autoApprove ? NewsStatus.APPROVED : NewsStatus.PENDING;
    post.approved_by = autoApprove ? user.id : null;

    const autoTranslate = (await this.settings.get('auto_translate_news')) === 'true';
    if (autoApprove && autoTranslate && (!post.title_en || !post.content_en)) {
  console.log('[news.translate] trigger', { where: 'submit', autoApprove, autoTranslate, hasEn: Boolean(post.title_en && post.content_en) });
  const t = await this.translateToEnglish({ title_id: post.title_id, content_id: post.content_id });
      if (t) {
        post.title_en = t.title_en;
        post.content_en = t.content_en;
      }
    }

    return this.repo.save(post);
  }

  async approve(user: any, id: string) {
    const post = await this.repo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('news not found');
    if (post.status !== NewsStatus.PENDING) return post;

    post.status = NewsStatus.APPROVED;
    post.approved_by = user.id;

    const autoTranslate = (await this.settings.get('auto_translate_news')) === 'true';
    if (autoTranslate && (!post.title_en || !post.content_en)) {
  console.log('[news.translate] trigger', { where: 'publish', autoTranslate, hasEn: Boolean(post.title_en && post.content_en) });
  const t = await this.translateToEnglish({ title_id: post.title_id, content_id: post.content_id });
      if (t) {
        post.title_en = t.title_en;
        post.content_en = t.content_en;
      }
    }

    return this.repo.save(post);
  }

  async publish(user: any, id: string) {
    const post = await this.repo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('news not found');
    if (![NewsStatus.APPROVED, NewsStatus.PUBLISHED].includes(post.status)) throw new ForbiddenException('not approved');

    post.status = NewsStatus.PUBLISHED;
    post.published_by = user.id;
    return this.repo.save(post);
  }
}









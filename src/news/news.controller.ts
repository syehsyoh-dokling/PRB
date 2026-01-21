import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  UseGuards,
  Query,
  BadRequestException,
  Patch,
  Delete,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Policy } from '../common/decorators/policy.decorator';
import { PolicyGuard } from '../common/guards/policy.guard';
import { NewsService } from './news.service';

class CreateNewsDto {
  title_id: string;
  content_id: string;
  title_en?: string;
  content_en?: string;
}

class UpdateNewsDto {
  title_id?: string;
  content_id?: string;
  title_en?: string;
  content_en?: string;
}

@Controller('news')
export class NewsController {
  private toPublic(post: any) {
    if (!post) return post;
    const { created_by, approved_by, published_by, ...safe } = post;
    return safe;
  }

  private ok(data: any) {
    return { success: true, data, meta: { request_id: null } };
  }

  constructor(private readonly news: NewsService) {}

  // PUBLIC: list published news
  // NOTE: public endpoint only supports status=published (or no status)
  @Get()
  async listPublished(@Query('status') status?: string) {
    if (status && status !== 'published') {
      throw new BadRequestException('public endpoint only supports status=published');
    }
    const items = await this.news.listPublished();
    return this.ok(items.map((p: any) => this.toPublic(p)));
  }

  // ADMIN/SUPERADMIN: list by status (draft/approved/published/pending/rejected)
  // examples:
  // - GET /news/admin?status=draft
  // - GET /news/admin?status=approved
  // - GET /news/admin?status=published
  // - GET /news/admin?status=pending
  // - GET /news/admin?status=rejected
  @Get('admin')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'listAdmin')
  async listAdmin(@Query('status') status?: string) {
    const allowed = new Set(['draft', 'approved', 'published', 'pending', 'rejected']);
    const s = (status || 'draft').toLowerCase();

    if (!allowed.has(s)) {
      throw new BadRequestException('invalid status. allowed: draft, pending, approved, rejected, published');
    }

    const items = await this.news.listByStatus(s);
    return this.ok(items);
  }

  // PUBLIC: get one published news
  @Get(':id')
  async getPublished(@Param('id') id: string) {
    const post = await this.news.getPublished(id);
    if (!post) throw new NotFoundException('news not found');
    return this.ok(this.toPublic(post));
  }

  // MEMBER/ADMIN/SUPERADMIN: create draft
  @Post()
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'create')
  create(@CurrentUser() user: any, @Body() dto: CreateNewsDto) {
    return this.news.createDraft(user, dto);
  }

  // MEMBER/ADMIN/SUPERADMIN: update draft (member only own draft)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'edit')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateNewsDto) {
    return this.news.updateDraft(user, id, dto);
  }

  // MEMBER/ADMIN/SUPERADMIN: delete draft (member only own draft)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'delete')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.deleteDraft(user, id);
  }

  // MEMBER/ADMIN/SUPERADMIN: submit (member only own draft)
  @Post(':id/submit')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'submit')
  submit(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.submit(user, id);
  }

  // ADMIN/SUPERADMIN: approve pending (jurisdiction-ready in service later)
  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'approve')
  approve(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.approve(user, id);
  }

  // ADMIN/SUPERADMIN: publish approved
  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, PolicyGuard)
  @Policy('news', 'publish')
  publish(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.publish(user, id);
  }
}



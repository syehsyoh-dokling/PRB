import { Body, Controller, Get, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { NewsService } from './news.service';

class CreateNewsDto {
  title_id: string;
  content_id: string;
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
  @Get()
  async listPublished() {
    const items = await this.news.listPublished();
    return this.ok(items.map((p: any) => this.toPublic(p)));
  }

  // PUBLIC: get one published news
  @Get(':id')
  async getPublished(@Param('id') id: string) {
    const post = await this.news.getPublished(id);
    if (!post) throw new NotFoundException('news not found');
    return this.ok(this.toPublic(post));
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  create(@CurrentUser() user: any, @Body() dto: CreateNewsDto) {
    return this.news.createDraft(user, dto);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  submit(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.submit(user, id);
  }

  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  approve(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.approve(user, id);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  publish(@CurrentUser() user: any, @Param('id') id: string) {
    return this.news.publish(user, id);
  }
}


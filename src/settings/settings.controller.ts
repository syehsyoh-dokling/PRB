import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';
import { SettingsService } from './settings.service';

class PatchSettingsDto {
  auto_approve_news?: boolean;
  auto_translate_news?: boolean;
}

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  @Roles(UserRole.SUPERADMIN)
  async getAll() {
    return this.settings.getAll();
  }

  @Patch()
  @Roles(UserRole.SUPERADMIN)
  async patch(@Body() dto: PatchSettingsDto) {
    if (typeof dto.auto_approve_news === 'boolean') {
      await this.settings.set('auto_approve_news', String(dto.auto_approve_news));
    }
    if (typeof dto.auto_translate_news === 'boolean') {
      await this.settings.set('auto_translate_news', String(dto.auto_translate_news));
    }
    return this.settings.getAll();
  }
}

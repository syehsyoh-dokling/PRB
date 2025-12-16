import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

class CreateAdminDto {
  email: string;
  password: string;
  displayName: string;
}

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminUsersController {
  constructor(private readonly users: UsersService) {}

  @Post('create-admin')
  @Roles(UserRole.SUPERADMIN)
  async createAdmin(@Body() dto: CreateAdminDto) {
    const email = (dto.email ?? '').trim().toLowerCase();
    const password = dto.password ?? '';
    const displayName = (dto.displayName ?? '').trim();

    const hash = await bcrypt.hash(password, 10);
    const user = await this.users.createUser({
      email,
      passwordHash: hash,
      displayName,
      role: UserRole.ADMIN,
    });

    return { id: user.id, email: user.email, role: user.role, displayName: user.displayName };
  }
}

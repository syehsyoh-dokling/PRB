import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async createUser(params: { email: string; passwordHash: string; displayName: string; role?: UserRole }) {
    const user = this.repo.create({
      email: params.email,
      passwordHash: params.passwordHash,
      displayName: params.displayName,
      role: params.role ?? UserRole.MEMBER,
      isActive: true,
    });
    return this.repo.save(user);
  }

  async ensureSuperadmin(email: string, passwordHash: string, displayName: string) {
    const existing = await this.findByEmail(email);
    if (existing) return existing;
    return this.createUser({ email, passwordHash, displayName, role: UserRole.SUPERADMIN });
  }
}

import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async seedSuperadminIfNeeded() {
    const email = this.config.get<string>('SUPERADMIN_EMAIL') ?? '';
    const pass = this.config.get<string>('SUPERADMIN_PASSWORD') ?? '';
    const name = this.config.get<string>('SUPERADMIN_NAME') ?? 'Super Admin';
    if (!email || !pass) return;

    const hash = await bcrypt.hash(pass, 10);
    await this.users.ensureSuperadmin(email, hash, name);
  }

  async register(email: string, password: string, displayName: string) {
    const normalized = (email ?? '').trim().toLowerCase();
    if (!normalized || !password || !displayName) throw new BadRequestException('Missing fields');

    const exists = await this.users.findByEmail(normalized);
    if (exists) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.users.createUser({
      email: normalized,
      passwordHash,
      displayName: displayName.trim(),
      role: UserRole.MEMBER,
    });

    return this.issueToken(user.id, user.email, user.role, user.displayName);
  }

  async login(email: string, password: string) {
    const normalized = (email ?? '').trim().toLowerCase();
    const user = await this.users.findByEmail(normalized);
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    return this.issueToken(user.id, user.email, user.role, user.displayName);
  }

  issueToken(sub: string, email: string, role: string, displayName: string) {
    const expiresIn: any = this.config.get<string>('JWT_EXPIRES_IN') ?? '7d';
    const accessToken = this.jwt.sign({ sub, email, role, displayName }, { expiresIn });
    return { accessToken, user: { id: sub, email, role, displayName } };
  }
}


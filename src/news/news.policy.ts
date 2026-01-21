import { Injectable } from '@nestjs/common';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class NewsPolicy {
  // Adapter for PolicyGuard (expects policy.can(user, action, ctx))
  async can(user: any, action: string, _ctx?: any) {
    const fn: any = (this as any)[action];
    if (typeof fn !== 'function') return false;
    return !!fn.call(this, user);
  }

  // PUBLIC
  listPublished(_user: any) {
    return true;
  }

  getPublished(_user: any) {
    return true;
  }

  // ADMIN/SUPERADMIN
  listAdmin(user: any) {
    return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;
  }

  create(user: any) {
    return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;
  }

  submit(user: any) {
    return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;
  }

  // SUPERADMIN only
  approve(user: any) {
    return user?.role === UserRole.SUPERADMIN;
  }

  // ADMIN/SUPERADMIN
  publish(user: any) {
    return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;
  }

  // (optional future)
  edit(user: any) {
    return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;
  }

  delete(user: any) {
    return user?.role === UserRole.SUPERADMIN;
  }
}

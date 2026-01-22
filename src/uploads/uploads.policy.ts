import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadsPolicy {
  // PolicyGuard expects policy.can(user, action, ctx)
  can(user: any, action: string, _ctx?: any) {
    switch (action) {
      case 'presign':
      case 'complete':
      case 'meta.read':
      case 'meta.write':
        return this.isAdmin(user);
      default:
        return false;
    }
  }

  private isAdmin(user: any) {
    const role = String(user?.role ?? '').toLowerCase();
    return role === 'admin' || role === 'superadmin';
  }
}


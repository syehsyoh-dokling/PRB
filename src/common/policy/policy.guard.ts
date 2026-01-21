import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PolicyRegistry } from './policy.registry';

@Injectable()
export class PolicyGuard implements CanActivate {
  constructor(private readonly registry: PolicyRegistry) {}

  private getResource(req: any): string {
    // baseUrl usually like "/news"
    const base = (req.baseUrl || '').toString().replace(/^\/+/, '');
    if (base) return base;

    // fallback: originalUrl like "/news/xxx/publish"
    const url = (req.originalUrl || '').toString().replace(/^\/+/, '');
    return url.split('?')[0].split('/')[0] || '';
  }

  private getAction(req: any): string {
    // Example:
    // POST /news            => create
    // POST /news/:id/submit => submit
    // POST /news/:id/approve=> approve
    // POST /news/:id/publish=> publish
    // GET  /news/admin      => listAdmin
    // GET  /news/:id        => getPublished
    // GET  /news            => listPublished

    const method = (req.method || 'GET').toUpperCase();
    const pathTemplate = (req.route?.path || '').toString(); // e.g. ":id/publish" or "admin" or ""
    const baseUrl = (req.baseUrl || '').toString(); // "/news"
    const fullTemplate = `${baseUrl}${pathTemplate ? '/' + pathTemplate : ''}`.replace(/\/+/g, '/'); // "/news/:id/publish"

    // normalize
    const tail = fullTemplate.split('/').filter(Boolean).slice(1); // remove resource; tail is remaining segments
    const last = tail[tail.length - 1] || '';

    if (method === 'POST') {
      if (!last) return 'create';
      if (last === 'submit') return 'submit';
      if (last === 'approve') return 'approve';
      if (last === 'publish') return 'publish';
      return 'post';
    }

    if (method === 'GET') {
      if (last === 'admin') return 'listAdmin';
      if (!last) return 'listPublished';
      return 'getPublished';
    }

    if (method === 'PUT' || method === 'PATCH') return 'edit';
    if (method === 'DELETE') return 'delete';

    return method.toLowerCase();
  }

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    const resource = this.getResource(req);
    const action = this.getAction(req);

    const policy = this.registry.get(resource);
    if (!policy) throw new ForbiddenException('policy not registered');

    const fn = policy[action];
    if (typeof fn !== 'function') throw new ForbiddenException('policy action not defined');

    const allowed = fn.call(policy, user, req);
    if (!allowed) throw new ForbiddenException('policy denied');
    return true;
  }
}


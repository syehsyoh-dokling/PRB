import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { POLICY_KEY, PolicyMeta } from '../decorators/policy.decorator';
import { PolicyRegistry } from '../policy/policy.registry';

@Injectable()
export class PolicyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly registry: PolicyRegistry) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const meta = this.reflector.getAllAndOverride<PolicyMeta>(POLICY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No policy attached -> allow (don’t break existing routes).
    if (!meta) return true;

    const req: any = context.switchToHttp().getRequest();
    const user = req.user;

    if (!user) throw new UnauthorizedException();

    const policy = this.registry.get(meta.resource);
    if (!policy || typeof policy.can !== 'function') return true;

    // Provide request context (params/body/query) for more advanced rules later (jurisdiction, etc)
    const ok = await policy.can(user, meta.action, { req });

    if (!ok) throw new ForbiddenException();
    return true;
  }
}



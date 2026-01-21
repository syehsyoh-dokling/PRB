import { Injectable } from '@nestjs/common';

/**
 * OPTION 3 (long-term / cloneable):
 * - public(member): can create, edit own draft, delete own draft, submit own draft, view published
 * - admin: can create/edit/delete (as needed), submit, approve/publish
 * - superadmin: everything (including approve/publish)
 *
 * Jurisdiction-ready hook:
 * - Later you can enforce jurisdiction by checking req.user.jurisdiction_id vs post.jurisdiction_id
 *   without changing controllers again.
 */
@Injectable()
export class NewsPolicy {
  async can(user: any, action: string, ctx: { req: any }): Promise<boolean> {
    const role = String(user?.role || '').toLowerCase(); // member|admin|superadmin
    const req = ctx.req;

    // Fast allow for superadmin
    if (role === 'superadmin') return true;

    // Public read is handled by controller/service (only published), so policy focuses on mutations/admin listing.
    if (action === 'admin_list') {
      return role === 'admin' || role === 'superadmin';
    }

    if (action === 'create') {
      return role === 'admin' || role === 'superadmin' || role === 'member';
    }

    if (action === 'approve' || action === 'publish') {
      return role === 'admin' || role === 'superadmin';
    }

    if (action === 'edit' || action === 'delete' || action === 'submit') {
      // Ownership rule for member, broader for admin.
      if (role === 'admin') return true;

      if (role === 'member') {
        // owner check must be enforced in service; here we only allow "attempt".
        // But we can still do a soft check if request already has loaded entity somewhere in future.
        return true;
      }

      return false;
    }

    return false;
  }
}

import { Injectable } from '@nestjs/common';

@Injectable()
export class PolicyRegistry {
  private policies = new Map<string, any>();

  register(resource: string, policy: any) {
    this.policies.set(resource, policy);
  }

  get(resource: string) {
    return this.policies.get(resource);
  }
}

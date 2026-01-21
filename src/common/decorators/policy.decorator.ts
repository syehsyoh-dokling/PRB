import { SetMetadata } from '@nestjs/common';

export const POLICY_KEY = 'policy';

export type PolicyMeta = {
  resource: string;
  action: string;
};

export const Policy = (resource: string, action: string) =>
  SetMetadata(POLICY_KEY, { resource, action } satisfies PolicyMeta);

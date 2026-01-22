import { Global, Module } from '@nestjs/common';
import { PolicyRegistry } from './policy.registry';
import { PolicyGuard } from '../guards/policy.guard';

@Global()
@Module({
  providers: [PolicyRegistry, PolicyGuard],
  exports: [PolicyRegistry, PolicyGuard],
})
export class PolicyModule {}

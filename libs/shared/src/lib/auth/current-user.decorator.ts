import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser } from './jwt-payload';

/** Injects the user set by JwtAuthGuard. Only use on guarded routes. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser =>
    context.switchToHttp().getRequest().user,
);

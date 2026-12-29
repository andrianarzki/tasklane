import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Request } from 'express';

export interface CurrentUserData {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type RequestWithUser = Request & { user?: CurrentUserData };

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

/** Routes need a signed-in user unless they are marked with this. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<RequestWithUser>().user,
);

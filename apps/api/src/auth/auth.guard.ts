import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { IS_PUBLIC, RequestWithUser, ROLES } from './auth.decorators';
import { ACCESS_COOKIE } from './auth.cookies';
import { TokenService } from './token.service';

/** Checks sign-in first, then the role, for every route in the application. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = await this.tokens.findUser(request.cookies?.[ACCESS_COOKIE]);
    if (!user) throw new UnauthorizedException('Log in to continue.');
    request.user = user;

    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES, targets);
    if (roles && !roles.includes(user.role)) {
      throw new ForbiddenException("Your role doesn't have access to this.");
    }
    return true;
  }
}

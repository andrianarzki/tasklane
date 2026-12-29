import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { Env } from '../config/env';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF protection next to SameSite cookies: browsers always send Origin with
 * state-changing requests, so one from an unknown site is refused. Requests
 * without Origin come from non-browser clients, which hold no user's cookies.
 */
@Injectable()
export class OriginGuard implements CanActivate {
  private readonly allowed: Set<string>;

  constructor(config: ConfigService<Env, true>) {
    const origins: string = config.get('ALLOWED_ORIGINS', { infer: true });
    this.allowed = new Set(origins.split(',').map((origin) => origin.trim()));
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;
    if (SAFE_METHODS.has(request.method) || !origin || this.allowed.has(origin))
      return true;
    throw new ForbiddenException('Requests from this site are not allowed.');
  }
}

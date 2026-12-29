import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUserData } from './auth.decorators';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/** Two tabs may refresh at the same moment; this keeps the slower one signed in. */
const ROTATION_GRACE_MS = 10_000;

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class TokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Starts a new session. Every token rotated from it shares the family id. */
  createSession(userId: string): Promise<TokenPair> {
    return this.issue(userId, randomUUID());
  }

  /** Exchanges a refresh token for a new pair. Each token works once. */
  async rotate(refreshToken: string | undefined): Promise<TokenPair> {
    const stored = refreshToken
      ? await this.prisma.refreshToken.findUnique({
          where: { tokenHash: hash(refreshToken) },
        })
      : null;
    const now = new Date();
    if (!stored || stored.revokedAt || stored.expiresAt <= now) throw this.sessionEnded();

    // The condition makes sure only one of several parallel requests wins.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, rotatedAt: null, revokedAt: null },
      data: { rotatedAt: now },
    });

    if (count === 0) {
      const current = await this.prisma.refreshToken.findUnique({
        where: { id: stored.id },
      });
      const withinGrace =
        current?.rotatedAt &&
        !current.revokedAt &&
        now.getTime() - current.rotatedAt.getTime() < ROTATION_GRACE_MS;
      if (!withinGrace) {
        // An old token came back, so it may be stolen. End the whole session.
        await this.revokeFamily(stored.familyId);
        throw this.sessionEnded();
      }
    }

    return this.issue(stored.userId, stored.familyId);
  }

  async revoke(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hash(refreshToken) },
    });
    if (stored) await this.revokeFamily(stored.familyId);
  }

  /**
   * Loads the user on every request, so a changed role or a deleted account
   * takes effect immediately. `ignoreExpiration` is only for attributing
   * analytics events; it must never be used to grant access.
   */
  async findUser(
    accessToken: string | undefined,
    options: { ignoreExpiration?: boolean } = {},
  ): Promise<CurrentUserData | null> {
    if (!accessToken) return null;
    let userId: string;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(accessToken, options);
      userId = payload.sub;
    } catch {
      return null;
    }
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true },
    });
  }

  private async issue(userId: string, familyId: string): Promise<TokenPair> {
    const refreshToken = randomBytes(32).toString('base64url');
    const days = this.config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true });
    const expiresAt = new Date(Date.now() + days * 86_400_000);

    const [accessToken] = await Promise.all([
      this.jwt.signAsync({ sub: userId }),
      this.prisma.refreshToken.create({
        data: { userId, familyId, tokenHash: hash(refreshToken), expiresAt },
      }),
      this.prisma.refreshToken.deleteMany({
        where: { userId, expiresAt: { lt: new Date() } },
      }),
    ]);
    return { accessToken, refreshToken };
  }

  private async revokeFamily(familyId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private sessionEnded() {
    return new UnauthorizedException('Your session has ended. Log in again.');
  }
}

import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthRateLimit } from '../common/rate-limits';
import { Env } from '../config/env';
import {
  ACCESS_COOKIE,
  accessCookieOptions,
  REFRESH_COOKIE,
  refreshCookieOptions,
} from './auth.cookies';
import { CurrentUser, CurrentUserData, Public } from './auth.decorators';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { TokenPair, TokenService } from './token.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly secure: boolean;
  private readonly maxAge: number;

  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokenService,
    config: ConfigService<Env, true>,
  ) {
    this.secure = config.get('COOKIE_SECURE', { infer: true });
    this.maxAge = config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true }) * 86_400_000;
  }

  @Public()
  @AuthRateLimit()
  @Post('register')
  @ApiOperation({ summary: 'Create a member account and sign in' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.auth.register(dto);
    this.setCookies(response, await this.tokens.createSession(user.id));
    return user;
  }

  @Public()
  @AuthRateLimit()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Sign in and receive session cookies' })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const user = await this.auth.login(dto);
    this.setCookies(response, await this.tokens.createSession(user.id));
    return user;
  }

  @Public()
  @Post('refresh')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exchange the refresh cookie for a new session pair' })
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    try {
      this.setCookies(
        response,
        await this.tokens.rotate(request.cookies?.[REFRESH_COOKIE]),
      );
    } catch (error) {
      this.clearCookies(response);
      throw error;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'End the session' })
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.tokens.revoke(request.cookies?.[REFRESH_COOKIE]);
    this.clearCookies(response);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get the signed-in user' })
  me(@CurrentUser() user: CurrentUserData) {
    return user;
  }

  /**
   * The access cookie outlives the JWT inside it. The API still rejects the
   * expired JWT; the cookie only tells the web app that a session may exist.
   */
  private setCookies(response: Response, pair: TokenPair) {
    const { maxAge, secure } = this;
    response.cookie(ACCESS_COOKIE, pair.accessToken, {
      ...accessCookieOptions(secure),
      maxAge,
    });
    response.cookie(REFRESH_COOKIE, pair.refreshToken, {
      ...refreshCookieOptions(secure),
      maxAge,
    });
  }

  private clearCookies(response: Response) {
    response.clearCookie(ACCESS_COOKIE, accessCookieOptions(this.secure));
    response.clearCookie(REFRESH_COOKIE, refreshCookieOptions(this.secure));
  }
}

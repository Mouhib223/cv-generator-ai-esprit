import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import type { CookieOptions, Request, Response } from 'express'
import { Public } from '../../common/decorators/public.decorator.js'
import { AuthRateLimitGuard } from '../../common/guards/auth-rate-limit.guard.js'
import { AuthResponse, LoginDto, RegisterDto } from './dto/auth.dto.js'
import { AuthService } from './auth.service.js'

const REFRESH_COOKIE = 'smartcv_refresh'

@ApiTags('auth')
@Controller('auth')
@UseGuards(AuthRateLimitGuard)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  // ── POST /auth/register ────────────────────────────────────────────

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Create an account and start a session' })
  @ApiCreatedResponse({
    description: 'Account created. Refresh cookie set, access token returned.',
    type: AuthResponse,
  })
  @ApiConflictResponse({ description: 'E-mail already registered.' })
  @ApiTooManyRequestsResponse({ description: 'Too many attempts.' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const result = await this.authService.register(dto)
    this.setRefreshCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresAt,
    )
    return { user: result.user, accessToken: result.accessToken }
  }

  // ── POST /auth/login ───────────────────────────────────────────────

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with e-mail and password' })
  @ApiOkResponse({
    description: 'Authenticated. Refresh cookie set, access token returned.',
    type: AuthResponse,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials (generic message).',
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const result = await this.authService.login(dto)
    this.setRefreshCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresAt,
    )
    return { user: result.user, accessToken: result.accessToken }
  }

  // ── POST /auth/refresh ─────────────────────────────────────────────

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rotate the refresh cookie and get a new access token',
  })
  @ApiOkResponse({ description: 'New token pair issued.', type: AuthResponse })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired session.' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const presented = this.readRefreshCookie(req)
    const result = await this.authService.refresh(presented)
    this.setRefreshCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresAt,
    )
    return { user: result.user, accessToken: result.accessToken }
  }

  // ── POST /auth/logout ──────────────────────────────────────────────

  @Public() // logout must work even with an expired access token
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke the current session' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.authService.logout(this.readRefreshCookie(req))
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions())
  }

  // ── GET /auth/session (silent restore) ────────────────────────────

  @Public()
  @Get('session')
  @ApiOperation({
    summary: 'Silently restore the session from the refresh cookie',
  })
  @ApiOkResponse({ description: 'Active session restored.' })
  @ApiUnauthorizedResponse({ description: 'No active session.' })
  @ApiBearerAuth('access-token')
  async session(@Req() req: Request) {
    const presented = this.readRefreshCookie(req)
    if (!presented) {
      return { user: null }
    }
    const user = await this.authService.validateRefreshAndGetUser(presented)
    return { user }
  }

  // ── Cookie helpers ──────────────────────────────────────────────────

  private readRefreshCookie(req: Request): string | undefined {
    return req.cookies?.[REFRESH_COOKIE]
  }

  private setRefreshCookie(
    res: Response,
    token: string,
    expiresAt: Date,
  ): void {
    res.cookie(REFRESH_COOKIE, token, {
      ...this.cookieOptions(),
      expires: expiresAt,
    })
  }

  private cookieOptions(): CookieOptions {
    const isProduction = this.config.get('NODE_ENV') === 'production'
    return {
      httpOnly: true, // JS can never read the refresh token
      secure: isProduction, // HTTPS-only in production
      sameSite: 'lax', // CSRF-resistant for top-level navigation
      path: '/api/v1/auth', // only sent to auth endpoints
    }
  }
}

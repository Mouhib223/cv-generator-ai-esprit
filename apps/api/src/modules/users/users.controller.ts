import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Res,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import type { Response } from 'express'
import { CurrentUser } from '../../common/decorators/current-user.decorator.js'
import { AuthRateLimitGuard } from '../../common/guards/auth-rate-limit.guard.js'
import {
  ChangePasswordDto,
  PublicUserResponse,
  UpdateProfileDto,
} from './dto/users.dto.js'
import { UsersService } from './users.service.js'

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @ApiOkResponse({
    description: 'Current user profile.',
    type: PublicUserResponse,
  })
  async getMe(
    @CurrentUser() user: { id: string },
  ): Promise<PublicUserResponse> {
    return this.usersService.getMe(user.id)
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the authenticated user profile' })
  @ApiOkResponse({ description: 'Updated profile.', type: PublicUserResponse })
  @ApiConflictResponse({
    description: 'E-mail already used by another account.',
  })
  async updateMe(
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateProfileDto,
  ): Promise<PublicUserResponse> {
    return this.usersService.updateProfile(user.id, dto)
  }

  @Patch('me/password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  @ApiOperation({
    summary: 'Change the account password (revokes all sessions)',
  })
  @ApiOkResponse({
    description: 'Password changed. All sessions revoked.',
    schema: { example: { revokedSessions: 2 } },
  })
  @ApiUnauthorizedResponse({ description: 'Current password incorrect.' })
  async changePassword(
    @CurrentUser() user: { id: string },
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changePassword(user.id, dto)
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete the account and every owned record' })
  @ApiNoContentResponse({
    description: 'Account and all data deleted (cascade).',
  })
  async deleteMe(
    @CurrentUser() user: { id: string },
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.usersService.deleteAccount(user.id)
    // The refresh cookie, if any, points at a deleted token row.
    res.clearCookie('smartcv_refresh', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/v1/auth',
    })
  }
}

/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ApiDoc } from '../decorators/swagger.decorator';
import { AuthService } from './auth.service';
import { signInDto, signUpDto } from './dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { JwtOrApiKeyGuard } from './guards/jwt-or-api-key.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import {
  AuthResponse,
  OtpResponse,
  SignUpResponse,
  TokenResponse,
  VerifyOtpResponse,
} from './response';

@ApiTags('Authentication')
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(
    private authService: AuthService,
    private config: ConfigService,
  ) {}

  @ApiDoc({
    summary: 'User Sign-Up',
    description: 'Creates a new user account with email and password.',
    response: SignUpResponse,
    status: HttpStatus.CREATED,
  })
  @Post('signup')
  async signUp(@Body() dto: signUpDto): Promise<SignUpResponse> {
    return this.authService.signUpWithCredentials(dto);
  }

  @ApiDoc({
    summary: 'User Sign-In',
    description:
      'Handles user sign-in with email and password. Sets refresh token as HTTP-only cookie.',
    response: AuthResponse,
    status: HttpStatus.OK,
  })
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() dto: signInDto,
    @Res({ passthrough: true })
    res: Response,
  ): Promise<AuthResponse> {
    const response = await this.authService.signInWithCredentials(dto);
    const nodeEnv = this.config.get<string>('NODE_ENV');
    res.cookie('refreshToken', response.refreshToken, {
      httpOnly: true,
      secure: nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
    });
    return response;
  }

  @ApiDoc({
    summary: 'OAuth Authentication',
    description:
      'Handles OAuth login from third-party providers. Creates/updates user and sets refresh token.',
    response: AuthResponse,
    status: HttpStatus.CREATED,
  })
  @Post('oauth')
  async handleOAuthLogin(
    @Body() oauthData: any,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    try {
      const response = await this.authService.handleOAuthLogin(oauthData);
      const nodeEnv = this.config.get<string>('NODE_ENV');
      res.cookie('refreshToken', response.refreshToken, {
        httpOnly: true,
        secure: nodeEnv === 'development',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });
      return response;
    } catch (error) {
      throw new HttpException(
        error?.message || 'OAuth login failed',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @ApiDoc({
    summary: 'Token Refresh',
    description:
      'Generates new access and refresh tokens using existing refresh token.',
    response: TokenResponse,
    status: HttpStatus.CREATED,
  })
  @Post('refresh-token')
  @UseGuards(RefreshTokenGuard) // Use the refresh token guard
  async getRefreshToken(
    @Req() req: any, // Get user from guard
    @Res({ passthrough: true }) res: Response,
  ): Promise<TokenResponse> {
    // Use the refresh token from the validated request
    const refreshToken = req.user.refreshToken;

    const new_tokens = await this.authService.refreshToken(refreshToken);
    const nodeEnv = this.config.get<string>('NODE_ENV');
    res.cookie('refreshToken', new_tokens.refreshToken, {
      httpOnly: true,
      secure: nodeEnv === 'development',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
    });

    return new_tokens;
  }

  @ApiDoc({
    summary: 'Send OTP',
    description: 'Sends a one-time password to the specified email address.',
    response: OtpResponse,
    status: HttpStatus.OK,
  })
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  async sendOtp(@Body() dto: SendOtpDto): Promise<OtpResponse> {
    return this.authService.sendOtp(dto);
  }

  @ApiDoc({
    summary: 'Resend OTP',
    description: 'Resends a one-time password to the specified email address.',
    response: OtpResponse,
    status: HttpStatus.CREATED,
  })
  @Post('resend-otp')
  async resendOtp(@Body() dto: SendOtpDto): Promise<OtpResponse> {
    return this.authService.resendOtp(dto);
  }

  @ApiDoc({
    summary: 'Verify OTP',
    description: 'Verifies the one-time password sent to the email address.',
    response: VerifyOtpResponse,
    status: HttpStatus.CREATED,
  })
  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto): Promise<VerifyOtpResponse> {
    return this.authService.verifyOtp(dto);
  }

  @ApiDoc({
    summary: 'User Logout',
    description: 'Signs out user by invalidating their refresh token.',
    status: HttpStatus.OK,
  })
  @Post('logout')
  @UseGuards(JwtOrApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const userId = req.user.id;
    const userType = req.user.userType || 'user';

    // Revoke the current refresh token
    await this.authService.revokeAllUserTokens(userId);

    // Clear the refresh token cookie
    res.clearCookie('refreshToken');

    return { message: 'Logged out successfully' };
  }

  @ApiDoc({
    summary: 'Logout All Devices',
    description:
      'Revokes all tokens for the user, logging them out from all devices.',
    status: HttpStatus.OK,
  })
  @Post('logout-all')
  @UseGuards(JwtOrApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  async logoutAll(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const userId = req.user.id;
    const userType = req.user.userType || 'user';

    // Revoke ALL tokens for this user (all devices)
    await this.authService.revokeAllUserTokens(userId);

    // Clear the refresh token cookie
    res.clearCookie('refreshToken');

    return { message: 'Logged out from all devices successfully' };
  }

  @ApiDoc({
    summary: 'Get User Profile',
    description: 'Retrieves comprehensive user profile information.',
    status: HttpStatus.CREATED, // Should probably be OK/200 but controller creates it as POST
  })
  @Post('profile')
  async getProfile(@Body('userId') userId: string) {
    return this.authService.getUserProfile(userId);
  }
}

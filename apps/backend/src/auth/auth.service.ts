/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client'; // Add this import
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { OtpService } from '../otp/otp.service';
import { signInDto, signUpDto } from './dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import {
  AuthResponse,
  OtpResponse,
  TokenResponse,
  VerifyOtpResponse,
} from './response';

@Injectable({})
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private otpService: OtpService,
    private mailService: MailService,
  ) {}

  /**
   * Enhanced getToken method with better payload and token storage
   */
  async getToken(
    id: string,
    email: string,
    role: string, // Changed from optional to required
  ): Promise<TokenResponse> {
    // Enhanced payload with more information
    const payload = {
      sub: id,
      email,
      role,
      iat: Math.floor(Date.now() / 1000),
      // Add token version for invalidating all tokens if needed
      tokenVersion: await this.getTokenVersion(id),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: this.config.get('ACCESS_TOKEN_EXPIRES_IN', '15m'),
        secret: this.config.get('JWT_ACCESS_SECRET'),
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: this.config.get('REFRESH_TOKEN_EXPIRES_IN', '7d'),
        secret: this.config.get('JWT_REFRESH_SECRET'),
      }),
    ]);

    // Store the refresh token in database
    await this.storeRefreshToken(id, refreshToken);

    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  }

  /**
   * Get current token version for a user
   */
  private async getTokenVersion(userId: string): Promise<number> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { tokenVersion: true },
      });
      return user?.tokenVersion || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Store refresh token in database
   */
  private async storeRefreshToken(userId: string, refreshToken: string) {
    try {
      const updateData = {
        refreshToken,
        lastActiveAt: new Date(),
        updatedAt: new Date(),
      };

      await this.prisma.user.update({
        where: { id: userId },
        data: updateData,
      });
    } catch (error) {
      console.error('Error storing refresh token:', error);
      // Don't throw error here as token generation succeeded
    }
  }

  /**
   * Enhanced refresh token method with atomic updates
   */
  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    try {
      // Verify the refresh token first
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });

      // Find user by refresh token with atomic check
      const user = await this.prisma.user.findFirst({
        where: {
          id: payload.sub,
          refreshToken,
          // Check token version to ensure token wasn't invalidated
          tokenVersion: payload.tokenVersion || 0,
        },
        select: {
          id: true,
          email: true,
          role: true,
          tokenVersion: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = await this.getToken(user.id, user.email, user.role);

      return tokens;
    } catch (error) {
      console.error('Refresh token error:', error);

      if (
        error.name === 'JsonWebTokenError' ||
        error.name === 'TokenExpiredError'
      ) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      throw new UnauthorizedException('Failed to refresh token');
    }
  }

  /**
   * Revoke all tokens for a user (useful for logout all devices)
   */
  async revokeAllUserTokens(userId: string): Promise<void> {
    try {
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          refreshToken: null,
          tokenVersion: { increment: 1 }, // Increment to invalidate all existing tokens
        },
      });
    } catch (error) {
      console.error('Error revoking tokens:', error);
      throw error;
    }
  }

  /**
   * Validate if a token is not close to expiry
   */
  isTokenValid(token: string, bufferMinutes: number = 1): boolean {
    try {
      const decoded = this.jwtService.verify(token, {
        secret: this.config.get('JWT_ACCESS_SECRET'),
      });

      const expiryTime = decoded.exp * 1000;
      const now = Date.now();
      const buffer = bufferMinutes * 60 * 1000;

      return expiryTime > now + buffer;
    } catch {
      return false;
    }
  }

  /**
   * Clean up expired refresh tokens (call this from cron job)
   */
  async cleanupExpiredTokens(): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 7); // 7 days ago

      // Clean up old refresh tokens
      const userCleanup = await this.prisma.user.updateMany({
        where: {
          OR: [
            { lastActiveAt: { lt: cutoffDate } },
            { updatedAt: { lt: cutoffDate } },
          ],
          refreshToken: { not: null },
        },
        data: { refreshToken: null },
      });

      console.log(`✅ [CLEANUP] Cleaned up ${userCleanup.count} user tokens`);
    } catch (error) {
      console.error('❌ [CLEANUP] Error cleaning up tokens:', error);
    }
  }

  /**
   * Get user info from token
   */
  async getUserFromToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.config.get('JWT_ACCESS_SECRET'),
      });

      return await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          email: true,
          role: true,
          tokenVersion: true,
        },
      });
    } catch {
      return null;
    }
  }

  /**
   * Create a new user account with email and password
   * @param dto Sign up data containing name, email, and password
   * @returns Success message with user data
   * @throws ForbiddenException if email already exists
   */
  async signUpWithCredentials(dto: signUpDto) {
    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
        include: {
          accounts: true,
        },
      });

      if (existingUser) {
        // Check if user was created via OAuth
        if (existingUser.accounts.length > 0) {
          // User exists with OAuth account(s)
          const providers = existingUser.accounts
            .map((acc) => acc.provider)
            .join(', ');
          throw new ConflictException(
            `An account with this email already exists. Please sign in using ${providers} or reset your password by using forgot password if you want to add credential login.`,
          );
        } else {
          // User exists with credentials
          throw new ConflictException('This email is already used');
        }
      }

      // Create new user with credentials
      const hashedPassword = bcrypt.hashSync(dto.password, 10);
      const user = await this.prisma.user.create({
        data: {
          ...dto,
          password: hashedPassword,
        },
      });

      return {
        message: 'User Created Successfully',
        data: {
          id: user.id,
          email: user.email,
          role: user.role,
          createdByTenantId: user.createdByTenantId,
        },
      };
    } catch (error) {
      // Fixed: Use correct Prisma error type
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('This email is already used');
        }
      }
      throw error;
    }
  }

  /**
   * Authenticate user with email and password
   * @param dto Sign in data containing email and password
   * @returns User data with access and refresh tokens
   * @throws UnauthorizedException if credentials are invalid
   */
  async signInWithCredentials(dto: signInDto): Promise<AuthResponse> {
    // Find the user with credentials and their OAuth accounts
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        accounts: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has a password
    if (!user?.password) {
      // User exists but was created via OAuth
      if (user.accounts.length > 0) {
        const providers = user.accounts.map((acc) => acc.provider).join(', ');
        throw new UnauthorizedException(
          `This account was created using ${providers}. Please sign in using ${providers} or set a password first.`,
        );
      } else {
        // This shouldn't happen, but just in case
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    const isPasswordValid = bcrypt.compareSync(dto.password, user?.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens - Fixed: pass role as string
    const tokens = await this.getToken(user.id, user.email, user.role);

    // Update user with refresh token
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  /**
   * Handle OAuth authentication from third-party providers
   * @param oauthData OAuth provider data including profile and token
   * @returns User data with access token and refresh token
   * @throws UnauthorizedExeption if OAuth authentication failed
   */
  async handleOAuthLogin(oauthData: any): Promise<AuthResponse> {
    const { provider, providerAccountId, profile, tokens } = oauthData;

    try {
      // First, check if user already exists with this provider account
      let user = await this.prisma.user.findFirst({
        where: {
          accounts: {
            some: {
              provider: provider,
              providerAccountId: providerAccountId,
            },
          },
        },
        include: {
          accounts: true,
        },
      });

      // If no user with this OAuth account, check by email
      if (!user && profile.email) {
        user = await this.prisma.user.findUnique({
          where: { email: profile.email },
          include: {
            accounts: true,
          },
        });

        // If user exists by email, link this OAuth account to existing user
        if (user) {
          // Check if this specific provider account already exists (shouldn't, but safety check)
          const existingAccount = user.accounts.find(
            (account) =>
              account.provider === provider &&
              account.providerAccountId === providerAccountId,
          );

          if (!existingAccount) {
            // Create new OAuth account for existing user
            await this.prisma.account.create({
              data: {
                userId: user.id,
                provider,
                providerAccountId,
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
                expires_at: tokens.expires_at,
              },
            });
          }

          // Update user profile with OAuth data if needed
          const updateData: any = {};
          if (!user.firstName && profile.firstName) {
            updateData.firstName = profile.firstName;
          }
          if (!user.lastName && profile.lastName) {
            updateData.lastName = profile.lastName;
          }
          if (!user.image && profile.image) {
            updateData.image = JSON.parse(JSON.stringify(profile.image));
          }
          if (!user.isVerified) {
            updateData.isVerified = true;
            updateData.emailVerified = new Date();
          }

          // Update user if there's data to update
          if (Object.keys(updateData).length > 0) {
            user = await this.prisma.user.update({
              where: { id: user.id },
              data: updateData,
              include: {
                accounts: true,
              },
            });
          }
        }
      }

      // If user exists (either found by OAuth account or by email), update tokens
      if (user) {
        // Find the specific provider account to update tokens
        const existingAccount = user.accounts.find(
          (account) =>
            account.provider === provider &&
            account.providerAccountId === providerAccountId,
        );

        if (existingAccount) {
          // Update existing account tokens
          await this.prisma.account.update({
            where: { id: existingAccount.id },
            data: {
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken,
              expires_at: tokens.expires_at,
            },
          });
        }
      } else {
        // Create new user and account (only if no user exists with this email)
        user = await this.prisma.user.create({
          data: {
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            email: profile.email,
            image: profile.image
              ? JSON.parse(JSON.stringify(profile.image))
              : {},
            isVerified: true, // Auto-verify OAuth users
            emailVerified: new Date(),
            accounts: {
              create: {
                provider,
                providerAccountId,
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
                expires_at: tokens.expires_at,
              },
            },
          },
          include: {
            accounts: true,
          },
        });
      }

      // Generate JWT tokens for the user - Fixed: pass role as string
      const generatedTokens = await this.getToken(
        user.id,
        user.email,
        user.role,
      );

      // Update user with refresh token
      await this.prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: generatedTokens.refreshToken },
      });

      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        accessToken: generatedTokens.accessToken,
        refreshToken: generatedTokens.refreshToken,
      };
    } catch (error) {
      console.error('OAuth login error:', error);
      throw new UnauthorizedException('OAuth authentication failed');
    }
  }

  /**
   * Send OTP to user's email address
   * @param dto Email data for OTP sending
   * @returns Success message
   * @throws BadRequestException if email sending fails
   */
  async sendOtp(dto: SendOtpDto): Promise<OtpResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('Email not found');
    }

    const otp = await this.otpService.createOtp(dto);
    await this.mailService.sendOtp(dto.email, otp);
    return {
      message: 'OTP sent to email',
    };
  }

  /**
   * Resend OTP to user's email address
   * @param dto Email data for OTP resending
   * @returns Success message
   * @throws BadRequestException if email sending fails
   */
  async resendOtp(dto: SendOtpDto): Promise<OtpResponse> {
    const otp = await this.otpService.resendOtp(dto);
    await this.mailService.sendOtp(dto.email, otp);
    return {
      message: 'OTP sent to email',
    };
  }

  /**
   * Verify OTP provided by user
   * @param dto OTP verification data containing email and OTP code
   * @returns Verification success response
   * @throws BadRequestException if OTP is invalid or expired
   */
  async verifyOtp(dto: VerifyOtpDto): Promise<VerifyOtpResponse> {
    const isValid = await this.otpService.verifyOtp(dto);
    if (!isValid) throw new BadRequestException('Invalid or expired OTP');
    return {
      isVerified: true,
      message: 'OTP Verified Successfully',
    };
  }

  /**
   * Sign out user by invalidating refresh token
   * @param userId User ID to sign out
   * @returns Success message
   */
  async signOut(userId: string): Promise<{ message: string }> {
    try {
      await this.prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });

      return {
        message: 'Signed out successfully',
      };
    } catch (error) {
      throw new BadRequestException('Failed to sign out');
    }
  }

  /**
   * Get user profile by ID
   * @param userId User ID
   * @returns User profile data
   * @throws UnauthorizedException if user not found
   */
  async getUserProfile(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          image: true,
          isVerified: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
          accounts: {
            select: {
              provider: true,
              providerAccountId: true,
            },
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return user;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Failed to get user profile');
    }
  }
}

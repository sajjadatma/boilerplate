import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ROLE_PERMISSIONS } from 'config/roles.config';
import { Request } from 'express';
import { Strategy } from 'passport-jwt';
import { PrismaService } from 'src/prisma/prisma.service';

// Custom extractor for refresh token from cookie or header
const tokenExtractor = (req: Request): string | null => {
  let token: string | null = null;

  // First try cookies (for browser requests)
  if (req && req.cookies) {
    token = req.cookies['refreshToken'];
  }

  // Fallback to Authorization header (for server-side requests)
  if (!token && req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  console.log('=== Token Extractor ===');
  console.log(
    'Cookie token:',
    req.cookies?.refreshToken ? 'Present' : 'Missing',
  );
  console.log(
    'Auth header:',
    req.headers.authorization ? 'Present' : 'Missing',
  );
  console.log('Final extracted token:', token ? 'Present' : 'Missing');

  return token;
};

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: tokenExtractor,
      secretOrKey: config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true,
      ignoreExpiration: false,
    });
  }

  async validate(req: Request, payload: any) {
    console.log('=== RefreshTokenStrategy.validate CALLED ===');
    console.log('Request URL:', req.url);
    console.log('Raw cookie header:', req.headers.cookie);
    console.log('Auth header:', req.headers.authorization);
    console.log('Parsed cookies:', req.cookies);
    console.log('Payload:', payload);

    // Get the refresh token using the same extraction logic
    const refreshToken = tokenExtractor(req); // Use the extractor function

    console.log(
      'Extracted refresh token:',
      refreshToken ? 'Present' : 'Missing',
    );
    console.log('Token value:', refreshToken); // Be careful with this in production

    if (!refreshToken) {
      console.log('❌ No refresh token found in cookies or headers');
      throw new Error('No refresh token provided');
    }

    try {
      // Try to find user first
      console.log('🔍 Looking for user with ID:', payload?.sub);
      const user = await this.prisma.user.findFirst({
        where: {
          id: payload?.sub,
          refreshToken: refreshToken,
        },
        select: {
          id: true,
          email: true,
          role: true,
          refreshToken: true,
        },
      });

      if (user) {
        console.log('✅ User found:', user.email);
        const permissions = ROLE_PERMISSIONS[user.role || ''] || [];
        return {
          id: user.id,
          email: user.email,
          role: user.role,
          permissions,
          refreshToken,
          ...payload,
        };
      }

      return null;
    } catch (error) {
      console.log('❌ Database error in validate:', error);
      throw error;
    }
  }
}

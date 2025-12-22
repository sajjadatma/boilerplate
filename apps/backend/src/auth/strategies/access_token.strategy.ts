import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ROLE_PERMISSIONS } from 'config/roles.config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload?.sub },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    // If user found, return user data
    if (user) {
      const permissions = ROLE_PERMISSIONS[user.role || ''] || [];
      return {
        id: user.id,
        email: user.email,
        role: user.role,
        permissions,
        ...payload,
      };
    }

    return null;
  }
}

import {
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
  private readonly logger = new Logger(RefreshTokenGuard.name);

  canActivate(context: ExecutionContext) {
    console.log('=== RefreshTokenGuard.canActivate CALLED ===');
    const request = context.switchToHttp().getRequest();
    console.log('Request URL:', request.url);
    console.log('Request Method:', request.method);
    console.log('Auth Header:', request.get('authorization'));
    console.log('All Headers:', request.headers);
    console.log('Raw Cookie Header:', request.headers.cookie);
    console.log('Parsed Cookies:', request.cookies);
    console.log('RefreshToken Cookie:', request.cookies?.refreshToken);

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    console.log('=== RefreshTokenGuard.handleRequest CALLED ===');
    console.log('Error:', err);
    console.log('User:', user ? 'Present' : 'Null');
    console.log('Info:', info);

    // Get the request object for additional debugging
    const request = context.switchToHttp().getRequest();
    console.log('Request cookies in handleRequest:', request.cookies);

    if (err) {
      console.log('❌ Guard error:', err.message || err);
      throw new UnauthorizedException(
        'Authentication error: ' + (err.message || err),
      );
    }

    if (!user) {
      console.log('❌ No user returned from strategy');
      console.log('Strategy info:', info);
      throw new UnauthorizedException('Invalid refresh token');
    }

    console.log('✅ Guard authentication successful');
    return user;
  }
}

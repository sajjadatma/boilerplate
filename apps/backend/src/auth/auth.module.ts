import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { MailModule } from 'src/mail/mail.module';
import { OtpModule } from 'src/otp/otp.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenCleanupService } from './token-cleanup.service';

@Global()
@Module({
  imports: [ConfigModule, OtpModule, MailModule, ScheduleModule.forRoot()],
  controllers: [AuthController],
  providers: [AuthService, JwtService, TokenCleanupService],
  exports: [AuthService, JwtService],
})
export class AuthModule {}

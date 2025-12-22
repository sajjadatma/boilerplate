import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { JwtOrApiKeyGuard } from './auth/guards/jwt-or-api-key.guard';
import { AccessTokenStrategy, RefreshTokenStrategy } from './auth/strategies';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { MailModule } from './mail/mail.module';
import { MailService } from './mail/mail.service';
import { MediaGalleryController } from './media_gallery/media_gallery.controller';
import { MediaGalleryModule } from './media_gallery/media_gallery.module';
import { MediaGalleryService } from './media_gallery/media_gallery.service';
import { OtpModule } from './otp/otp.module';
import { OtpService } from './otp/otp.service';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';
import { RolesModule } from './roles/roles.module';
import { RolesService } from './roles/roles.service';
import { UploadController } from './upload/upload.controller';
import { UploadModule } from './upload/upload.module';
import { UploadService } from './upload/upload.service';
import { AdminUsersController } from './user/admin/admin.controller';
import { UserController } from './user/user.controller';
import { UserModule } from './user/user.module';
import { UserService } from './user/user.service';

@Module({
  imports: [
    AuthModule,
    JwtModule.register({}),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 20, // 20 requests per minute
      },
    ]),
    ScheduleModule.forRoot(),
    PrismaModule,

    UserModule,
    OtpModule,
    MailModule,
    CloudinaryModule,
    UploadModule,

    RolesModule,

    MediaGalleryModule,
  ],
  providers: [
    PrismaService,
    AccessTokenStrategy,
    RefreshTokenStrategy,
    ConfigService,
    UserService,
    OtpService,
    MailService,
    UploadService,

    RolesService,

    MediaGalleryService,

    JwtOrApiKeyGuard,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
  controllers: [
    UserController,
    UploadController,

    AdminUsersController,

    MediaGalleryController,
  ],
  exports: [JwtOrApiKeyGuard],
})
export class AppModule {}

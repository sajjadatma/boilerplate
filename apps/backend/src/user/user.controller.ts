/* eslint-disable @typescript-eslint/no-unsafe-argument */

import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtOrApiKeyGuard } from 'src/auth/guards/jwt-or-api-key.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { ApiDoc } from '../decorators/swagger.decorator';
import {
  CreateUserDto,
  GenericMessageResponseDto,
  GetAllUsersResponse,
  ResetPasswordDto,
  UpdaateRoleDto,
  UpdateForgotPasswordResponseDto,
  UpdateForgottedPasswordDto,
  UpdateUserByAdminDto,
  UpdateUserDto,
  UserMessageResponseDto,
  UserResponseDto,
} from './dto';
import { UserService } from './user.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email?: string;
    [key: string]: any;
  };
}

@ApiTags('User')
@Controller({
  path: 'user',
  version: '1',
})
export class UserController {
  constructor(private userService: UserService) {}

  @ApiDoc({
    summary: 'Get all users',
    description: 'Retrieves all users. Returns total count and user list.',
    response: GetAllUsersResponse,
    status: HttpStatus.OK,
  })
  @Get()
  async getAllUsers() {
    return this.userService.getAllUser();
  }

  @ApiDoc({
    summary: 'Get user by ID',
    description: 'Retrieves a user by their unique ID.',
    response: UserResponseDto,
    status: HttpStatus.OK,
  })
  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @ApiDoc({
    summary: 'Get user by email',
    description: 'Retrieves a user by their email address.',
    response: UserResponseDto,
    status: HttpStatus.OK,
  })
  @Get('email/:email')
  async getUserByEmail(@Param('email') email: string) {
    return this.userService.getUserByEmail(email);
  }

  @ApiDoc({
    summary: 'Reset password',
    description: "Resets the authenticated user's password.",
    response: GenericMessageResponseDto,
    status: HttpStatus.OK,
  })
  @UseGuards(AuthGuard('jwt')) // make sure jwt guard is applied
  @Patch('reset-password')
  resetPassword(@Req() req, @Body() dto: ResetPasswordDto) {
    const userId: string = req.user.sub; // assuming sub contains userId from JWT
    return this.userService.resetPassword(userId, dto);
  }

  @ApiDoc({
    summary: 'Update user',
    description: 'Updates the authenticated user information.',
    response: UserResponseDto,
    status: HttpStatus.OK,
  })
  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  async updateUserById(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Request() req: any,
  ) {
    return this.userService.updateUserInformation(id, dto, req.user.id);
  }

  @ApiDoc({
    summary: 'Update forgotten password',
    description:
      "Updates a user's password via email (Admin/System usually, or public with token logic not shown here).",
    response: UpdateForgotPasswordResponseDto,
    status: HttpStatus.OK,
  })
  @Patch('forgot-update-password/:email')
  async updateUserForgottedPasswordById(
    @Param('email') email: string,
    @Body() dto: UpdateForgottedPasswordDto,
  ) {
    return this.userService.updateForgottedPassword(email, dto);
  }

  @ApiDoc({
    summary: 'Update user role (Admin)',
    description: "Updates a user's role. Requires Admin/SuperAdmin privileges.",
    response: UserMessageResponseDto,
    status: HttpStatus.OK,
  })
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(JwtOrApiKeyGuard, RolesGuard)
  @Patch('update-user-role/:userId')
  UpdateUserRole(
    @Body()
    dto: UpdaateRoleDto,
    @Request() req: AuthenticatedRequest,
    @Param('userId') userId: string,
  ) {
    return this.userService.UpdateRole(dto, userId);
  }

  @ApiDoc({
    summary: 'Update user (Admin)',
    description:
      'Updates a user including status. Requires Admin/SuperAdmin privileges.',
    response: UserMessageResponseDto,
    status: HttpStatus.OK,
  })
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(JwtOrApiKeyGuard, RolesGuard)
  @Patch('update-user/:userId')
  UpdateUser(
    @Body()
    dto: UpdateUserByAdminDto,
    @Request() req: AuthenticatedRequest,
    @Param('userId') userId: string,
  ) {
    return this.userService.UpdateUser(dto, userId);
  }
}

import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from 'src/auth/auth.service';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';

import {
  ResetPasswordDto,
  UpdaateRoleDto,
  UpdateForgottedPasswordDto,
  UpdateUserByAdminDto,
  UpdateUserDto,
} from './dto';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  constructor(
    private prisma: PrismaService,
    private authService: AuthService,
    private mailService: MailService,
  ) {}

  /**
   * Retrieve all users from the database.
   * @returns An object containing the total number of users and an array of user objects.
   * @throws {Error} If there is an error while retrieving users.
   */
  async getAllUser() {
    try {
      const users = await this.prisma.user.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          image: true,
          role: true,
          isVerified: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      if (!users || users.length === 0) {
        throw new NotFoundException('No users found');
      }
      return {
        totalUsers: users?.length,
        users,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  /**
   * Retrieves a user by their ID.
   * @param id - The ID of the user to retrieve
   * @returns A user object with their preferences, trip reviews, bookings, payments, and created trips. If the user is not found, a NotFoundException is thrown.
   * @throws {NotFoundException} If the user is not found.
   */
  async getUserById(id: string) {
    try {
      // find user with preferences
      const user = await this.prisma.user.findUnique({
        where: {
          id: id,
        },
      });

      // if user not found throw exeption
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return {
        ...user,
        password: 'Password Is Encripted',
      };
    } catch (error) {
      console.log(`error on fetching user`, error);
      throw error;
    }
  }

  /**
   * Retrieves a user by their email address.
   * @param email - The email address of the user to retrieve
   * @returns A user object with their preferences, trip reviews, bookings, payments, and created trips. If the user is not found, a NotFoundException is thrown.
   * @throws {NotFoundException} If the user is not found.
   */
  async getUserByEmail(email: string) {
    try {
      // find user with preferences
      const user = await this.prisma.user.findUnique({
        where: {
          email: email,
        },
      });

      // if user not found throw exeption
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      console.log(`error on fetching user`, error);
      throw error;
    }
  }

  /**
   * Update user information.
   * @param id - The ID of the user to update
   * @param dto - The user information to update
   * @returns The updated user object with their preferences, trip reviews, bookings, payments, and created trips. If the user is not found, a NotFoundException is thrown.
   * @throws {NotFoundException} If the user is not found.
   */

  async updateUserInformation(id: string, dto: UpdateUserDto, userId: string) {
    try {
      // find user with preferences
      const user = await this.prisma.user.update({
        where: {
          id: id,
        },
        data: {
          ...dto,
        },
      });
      console.log(user);
      // check if user is the same as the one logged in
      if (user.id !== userId) {
        throw new ForbiddenException('Access Denied');
      }

      // if user not found throw exeption
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      console.log(`error on fetching user`, error);
      throw error;
    }
  }

  /**
   * Updates the password for a user with a forgotten password.
   * @param email The email of the user to update
   * @param dto The new password to use
   * @returns An object with a success message, and the updated user object with their preferences.
   * @throws {NotFoundException} If the user is not found.
   * @throws {Error} If there is an error updating the user.
   */
  async updateForgottedPassword(
    email: string,
    dto: UpdateForgottedPasswordDto,
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new NotFoundException('No user found with this email');
      }

      const hashedPassword = bcrypt.hashSync(dto.password, 10);

      const updatedUser = await this.prisma.user.update({
        where: { email },
        data: { password: hashedPassword },
      });

      return {
        message: 'Password Changed Successfully',
        updatedUser,
      };
    } catch (error) {
      console.error('Error updating forgotten password:', error);
      throw error;
    }
  }

  /**
   * Resets the password for a user.
   * @param userId The ID of the user to reset the password for.
   * @param dto The old password and new password to use.
   * @returns An object with a success message.
   * @throws {NotFoundException} If the user is not found.
   * @throws {ForbiddenException} If the user does not have a password set, or the old password is incorrect.
   * @throws {Error} If there is an error updating the user.
   */
  async resetPassword(userId: string, dto: ResetPasswordDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }
      if (!user.password) {
        throw new ForbiddenException('User does not have a password set');
      }

      const passwordMatches = bcrypt.compareSync(
        dto.old_password,
        user?.password,
      );

      if (!passwordMatches) {
        throw new ForbiddenException('Old password is incorrect');
      }

      const hashedNewPassword = bcrypt.hashSync(dto.new_password, 10);
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedNewPassword,
        },
      });

      return {
        message: 'Password updated successfully',
      };
    } catch (error) {
      console.log('Error resetting password:', error);
      throw error;
    }
  }

  async UpdateRole(dto: UpdaateRoleDto, userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

      if (!user) {
        throw new NotFoundException('User not found for update');
      }
      /*       if (reqUserId !== user?.createdById) {
        throw new ForbiddenException('You are not allowed to update this user');
      } */

      const updatedUser = await this.prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          role: dto.role,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return {
        message: 'User Role Updated Successfully',
        user: updatedUser,
      };
    } catch (error) {
      this.logger.error(`Failed to update user role: ${error.message}`);
      throw error;
    }
  }

  async UpdateUser(dto: UpdateUserByAdminDto, userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

      if (!user) {
        throw new NotFoundException('User not found for update');
      }
      /*       if (reqUserId !== user?.createdById) {
        throw new ForbiddenException('You are not allowed to update this user');
      } */

      if (dto.password?.trim()) {
        dto.password = await bcrypt.hash(dto.password, 10);
      }
      const updatedUser = await this.prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          ...dto,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
          createdById: true,
          createdByTenantId: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return {
        message: 'User Updated Successfully',
        user: updatedUser,
      };
    } catch (error) {
      this.logger.error(`Failed to update user: ${error.message}`);
      throw error;
    }
  }
}

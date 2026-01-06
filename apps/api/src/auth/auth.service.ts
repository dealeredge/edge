import { PrismaService } from '@libs/prisma';
import * as bcrypt from 'bcrypt';

import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import {
  Dealership,
  DealershipStatus,
  Role,
  RoleName,
  User,
  UserStatus,
} from '@prisma/client';

import { MailService } from '../mail/mail.service';
import { CurrentUserData } from './decorators/current-user.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { RegisterResponseDto } from './dto/register-response.dto';
import { RegisterDto } from './dto/register.dto';
import { SetupPasswordDto } from './dto/setup-password.dto';

type UserWithRelations = User & {
  role: Role;
  dealership: Dealership | null;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  public async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<UserWithRelations, 'password'> | null> {
    this.logger.debug(`Validating user with email: ${email}`);

    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        role: true,
        dealership: true,
      },
    });

    if (!user) {
      this.logger.debug(`User ${email} not found`);

      throw new UnauthorizedException(
        'No account found with this email address. Please check your email or register a new account.',
      );
    }

    if (!user.password) {
      this.logger.debug(`User ${email} has no password set up`);

      throw new UnauthorizedException(
        'Your dealership account is pending approval. Once approved, you will receive an email to set up your password.',
      );
    }

    // Check if user is SUPER_ADMIN or STAFF_ADMIN
    const isSuperAdmin = user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN;
    const isStaffAdmin = user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    // For users who are neither SUPER_ADMIN nor STAFF_ADMIN, validate dealership status
    if (!isSuperAdmin && !isStaffAdmin) {
      if (!user.dealership) {
        this.logger.debug(`User ${email} is not associated with a dealership`);

        throw new UnauthorizedException(
          'User is not associated with a dealership',
        );
      }

      if (user.dealership.status !== DealershipStatus.APPROVED) {
        this.logger.debug(
          `User's dealership is not enabled: ${user.dealership.status}`,
        );

        throw new UnauthorizedException(
          'Dealership is not enabled, contact support',
        );
      }
    }

    if (await bcrypt.compare(password, user.password)) {
      this.logger.debug(`User ${email} validated successfully`);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _password, ...result } = user;

      return result;
    }

    this.logger.debug(`User ${email} validation failed`);

    return null;
  }

  public async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    this.logger.debug(`Attempting login for user: ${loginDto.email}`);

    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      this.logger.debug(
        `Login attempt failed for email: ${loginDto.email} - User not found`,
      );

      throw new UnauthorizedException(
        'Invalid email or password. Please check your credentials and try again.',
      );
    }

    this.logger.debug(`Login successful for user: ${loginDto.email}`);

    const payload: CurrentUserData = {
      id: user.id,
      email: user.email,
      dealershipId: user.dealershipId,
      role: {
        name: user.role.name,
        permissions: user.role.permissions as string[],
      },
    };

    const token = this.jwtService.sign(payload, {
      expiresIn: '24h', // 24 hours in string format
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
        lastName: user.lastName,
        firstName: user.firstName,
        dealershipId: user.dealershipId || '',
        dealershipName: user.dealership?.name || '',
        permissions: user.role.permissions as string[],
        status: user.status, // Add user status to response
      },
    };
  }

  public async register(
    registerDto: RegisterDto,
  ): Promise<RegisterResponseDto> {
    this.logger.debug(`Attempting registration for user: ${registerDto.email}`);

    const {
      email,
      firstName,
      lastName,
      organization,
      location,
      oemIds,
      phone,
      dmsId,
      monthlyProcessedWarrantyClaims,
    } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      this.logger.debug(`Registration failed - Email already exists: ${email}`);

      throw new ConflictException('Email already exists');
    }

    // Check if dealership name is unique
    const existingDealership = await this.prisma.dealership.findFirst({
      where: {
        name: organization,
      },
    });

    if (existingDealership) {
      this.logger.debug(
        `Registration failed - Dealership already exists: ${organization}`,
      );

      throw new ConflictException('Dealership name already exists');
    }

    this.logger.debug(`Creating new dealership: ${organization}`);

    // Get admin role
    const adminRole = await this.prisma.role.findFirst({
      where: {
        name: RoleName.DEALERSHIP_OWNER,
      },
    });

    if (!adminRole) {
      this.logger.error('Admin role not found');

      throw new Error('Admin role not found');
    }

    // Create dealership with multiple OEMs
    const newDealership = await this.prisma.dealership.create({
      data: {
        name: organization,
        location: location || 'To be updated',
        status: DealershipStatus.PENDING_APPROVAL,
        monthlyProcessedWarrantyClaims,
        oems: {
          create:
            oemIds?.map((oemId) => ({
              oemId,
              createdBy: 'SYSTEM',
            })) || [],
        },
        supportedDMS: dmsId
          ? {
              create: {
                supportedDMSId: dmsId,
                createdBy: 'SYSTEM',
              },
            }
          : undefined,
        createdBy: 'SYSTEM',
      },
    });

    // Create user without password
    this.logger.debug(`Creating new user: ${email}`);

    await this.prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        phoneNumber: phone,
        roleId: adminRole.id,
        dealershipId: newDealership.id,
        createdBy: 'SYSTEM',
      },
    });

    // Send registration confirmation email
    await this.mailService.sendRegistrationConfirmationEmail({
      to: email,
      firstName,
      dealershipName: organization,
    });

    this.logger.debug(`Registration successful for user: ${email}`);

    return {
      message:
        'Registration successful. Please check your email to set up your password.',
    };
  }

  public async generateSetupToken(userId: string): Promise<string> {
    this.logger.debug(`Generating setup token for user: ${userId}`);

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        role: true,
        dealership: true,
      },
    });

    if (!user) {
      this.logger.error(`User ${userId} not found`);

      throw new Error('User not found');
    }

    const payload: CurrentUserData = {
      id: user.id,
      email: user.email,
      dealershipId: user.dealershipId,
      role: {
        name: user.role.name,
        permissions: user.role.permissions as string[],
      },
      isTemporary: true,
    };

    return this.jwtService.sign(payload, {
      expiresIn: '24h', // 24 hours in string format
    });
  }

  public async setupPassword(
    setupPasswordDto: SetupPasswordDto,
    user: CurrentUserData,
  ): Promise<MessageResponseDto> {
    const foundUser = await this.prisma.user.findUnique({
      where: {
        id: user.id,
      },
    });

    if (!foundUser) {
      this.logger.warn(`User not found for id: ${user.id}`);

      throw new NotFoundException('User not found');
    }

    // If user already has a password, validate it's not the same
    if (foundUser.password) {
      const isSamePassword = await bcrypt.compare(
        setupPasswordDto.password,
        foundUser.password,
      );

      if (isSamePassword) {
        this.logger.warn(
          `User ${user.email} attempted to set the same password`,
        );

        throw new ConflictException(
          'New password must be different from the current one',
        );
      }
    }

    const hashedPassword = await this.hashPassword(setupPasswordDto.password);

    // If user is pending, mark as active when setting password
    const updateData: { password: string; status?: UserStatus } = {
      password: hashedPassword,
    };

    if (foundUser.status === 'PENDING') {
      updateData.status = 'ACTIVE' as UserStatus;
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });

    this.logger.log(`Password setup completed for user: ${user.email}`);

    return {
      message: 'Password setup completed successfully',
    };
  }

  public async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<MessageResponseDto> {
    this.logger.debug(
      `Processing forgot password request for: ${forgotPasswordDto.email}`,
    );

    const user = await this.prisma.user.findUnique({
      where: {
        email: forgotPasswordDto.email,
      },
      include: {
        dealership: true,
      },
    });

    if (!user) {
      this.logger.debug(
        `Forgot password request for non-existent email: ${forgotPasswordDto.email}`,
      );

      return {
        message:
          'If your email is registered, you will receive a password reset link',
      };
    }

    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const resetToken = await this.generateSetupToken(user.id);

    await this.mailService.sendPasswordResetEmail({
      to: user.email,
      firstName: user.firstName,
      dealershipName: user.dealership?.name || 'DealerEdge',
      resetPasswordUrl: `${frontendUrl}/update-password?token=${resetToken}&isFirstLogin=false`,
    });

    this.logger.debug(`Password reset email sent to: ${user.email}`);

    return {
      message:
        'If your email is registered, you will receive a password reset link',
    };
  }

  private async verifyToken(token: string): Promise<CurrentUserData> {
    try {
      return await this.jwtService.verifyAsync<CurrentUserData>(token, {
        ignoreExpiration: false,
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        this.logger.warn('Token has expired');

        throw new UnauthorizedException('Token has expired');
      }

      this.logger.error(`Token verification failed: ${error.message}`);

      throw new UnauthorizedException('Invalid token');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  public async getCurrentUser(user: CurrentUserData): Promise<AuthResponseDto> {
    this.logger.debug(`Retrieving user information for: ${user.email}`);

    const userWithDetails = await this.prisma.user.findUnique({
      where: {
        id: user.id,
      },
      include: {
        role: true,
        dealership: true,
      },
    });

    if (!userWithDetails) {
      this.logger.warn(`User not found for id: ${user.id}`);

      throw new NotFoundException('User not found');
    }

    // Create a new payload without the exp claim
    const payload: CurrentUserData = {
      id: userWithDetails.id,
      email: userWithDetails.email,
      dealershipId: userWithDetails.dealershipId,
      role: {
        name: userWithDetails.role.name,
        permissions: userWithDetails.role.permissions as string[],
      },
    };

    const token = this.jwtService.sign(payload, {
      expiresIn: '24h',
    });

    return {
      access_token: token,
      user: {
        id: userWithDetails.id,
        email: userWithDetails.email,
        role: userWithDetails.role.name,
        lastName: userWithDetails.lastName,
        firstName: userWithDetails.firstName,
        dealershipId: userWithDetails.dealershipId || '',
        dealershipName: userWithDetails.dealership?.name || '',
        permissions: userWithDetails.role.permissions as string[],
        status: userWithDetails.status, // Add status to match DTO
      },
    };
  }
}

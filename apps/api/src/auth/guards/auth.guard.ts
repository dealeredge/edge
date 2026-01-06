import { PrismaService } from '@libs/prisma';
import { Request } from 'express';

import {
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';

import { DealershipStatus, RoleName } from '@prisma/client';

import { CurrentUserData } from '../decorators/current-user.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

interface RequestWithUser extends Request {
  user?: CurrentUserData;
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if the route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      this.logger.debug('Route is public, skipping authentication');

      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      this.logger.warn('No token found in request headers');

      throw new UnauthorizedException('No token provided');
    }

    // Log token format for debugging
    const tokenParts = token.split('.');

    if (tokenParts.length !== 3) {
      this.logger.warn(
        `Invalid token format: expected 3 parts, got ${tokenParts.length}`,
      );

      throw new UnauthorizedException('Invalid token format');
    }

    try {
      const jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');

      if (!jwtSecret) {
        this.logger.error('JWT_SECRET is not defined in environment variables');

        throw new UnauthorizedException('Authentication configuration error');
      }

      this.logger.debug(
        `Attempting to verify token with length: ${token.length}`,
      );

      const payload = await this.jwtService.verifyAsync<CurrentUserData>(
        token,
        {
          ignoreExpiration: false,
          secret: jwtSecret,
        },
      );

      // Check if this is a setup password route
      const isSetupPasswordRoute =
        request.path === '/auth/setup-password' && request.method === 'POST';

      // If it's a setup password route, only allow temporary tokens
      if (isSetupPasswordRoute && !payload.isTemporary) {
        this.logger.warn('Non-temporary token used for setup password route');

        throw new UnauthorizedException(
          'Invalid token type for password setup',
        );
      }

      // If it's not a setup password route, don't allow temporary tokens
      if (!isSetupPasswordRoute && payload.isTemporary) {
        this.logger.warn('Temporary token used for non-setup route');

        throw new UnauthorizedException(
          'Invalid token type for this operation',
        );
      }

      // Check dealership status for non-super-admin users
      if (
        payload.dealershipId &&
        payload.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN &&
        payload.role.name !== RoleName.DEALER_EDGE_STAFF_USER
      ) {
        const dealership = await this.prisma.dealership.findUnique({
          where: { id: payload.dealershipId },
        });

        if (!dealership) {
          this.logger.warn(
            `Dealership not found for id: ${payload.dealershipId}`,
          );

          throw new UnauthorizedException('Dealership not found');
        }

        if (dealership.status === DealershipStatus.BLOCKED) {
          this.logger.warn(`Dealership ${dealership.id} is blocked`);

          throw new UnauthorizedException('Dealership is blocked');
        }
      }

      // Check user status
      const user = await this.prisma.user.findUnique({
        where: {
          id: payload.id,
        },
        select: {
          status: true,
        },
      });

      if (!user) {
        this.logger.warn(`User not found for id: ${payload.id}`);

        throw new UnauthorizedException('User not found');
      }

      if (user.status === 'BLOCKED') {
        this.logger.warn(`User ${payload.id} is blocked`);

        throw new UnauthorizedException('User is blocked');
      }

      if (user.status === 'INACTIVE') {
        this.logger.warn(`User ${payload.id} is inactive`);

        throw new UnauthorizedException('User is inactive');
      }

      request.user = payload;

      this.logger.debug(`Token validated for user: ${payload.email}`);
    } catch (error) {
      this.logger.warn(`Token validation failed: ${error.message}`);

      this.logger.debug(
        `Token validation error details: ${JSON.stringify({
          name: error.name,
          message: error.message,
          stack: error.stack,
        })}`,
      );

      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token has expired');
      }

      if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token format');
      }

      throw new UnauthorizedException(error.message);
    }

    return true;
  }

  private extractTokenFromHeader(request: RequestWithUser): string | undefined {
    const authHeader = request.headers.authorization;

    this.logger.debug(
      `Authorization header: ${authHeader ? 'present' : 'missing'}`,
    );

    const [type, token] = authHeader?.split(' ') ?? [];

    if (type !== 'Bearer') {
      this.logger.warn(`Invalid authorization type: ${type}`);

      return undefined;
    }

    return token;
  }
}

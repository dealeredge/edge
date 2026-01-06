import { PrismaService } from '@libs/prisma';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';

import { DealershipStatus, RoleName } from '@prisma/client';

import { CurrentUserData } from '../decorators/current-user.decorator';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const jwtSecret = configService.getOrThrow<string>('JWT_SECRET');

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  public async validate(payload: any): Promise<CurrentUserData> {
    this.logger.debug(`Validating JWT payload for user: ${payload.id}`);

    const user = await this.prisma.user.findUnique({
      where: {
        id: payload.id,
      },
      include: {
        role: true,
        dealership: true,
      },
    });

    if (!user) {
      this.logger.warn(`User not found for JWT payload: ${payload.id}`);

      throw new UnauthorizedException();
    }

    // Check if user is SUPER_ADMIN
    const isSuperAdmin = user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN;

    // For non-SUPER_ADMIN users, validate dealership status
    if (!isSuperAdmin && !payload.isTemporary) {
      if (!user.dealership) {
        this.logger.warn(`User is not associated with a dealership`);

        throw new UnauthorizedException(
          'User is not associated with a dealership',
        );
      }

      if (user.dealership.status !== DealershipStatus.APPROVED) {
        this.logger.warn(
          `User's dealership is not active: ${user.dealership.status}`,
        );

        throw new UnauthorizedException('Dealership is not active');
      }
    }

    const userData: CurrentUserData = {
      id: user.id,
      email: user.email,
      dealershipId: user.dealershipId,
      role: {
        name: user.role.name,
        permissions: user.role.permissions as string[],
      },
    };

    this.logger.debug(`JWT validation successful for user: ${user.id}`);

    return userData;
  }
}

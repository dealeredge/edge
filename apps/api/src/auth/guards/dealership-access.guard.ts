import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { CurrentUserData } from '../decorators/current-user.decorator';

@Injectable()
export class DealershipAccessGuard implements CanActivate {
  private readonly logger = new Logger(DealershipAccessGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: CurrentUserData = request.user;

    if (!user) {
      this.logger.warn('No user found in request context');

      throw new ForbiddenException('Authentication required');
    }

    const dealershipId = request.params?.dealershipId;

    if (!dealershipId) {
      this.logger.warn('No dealershipId found in request params');

      throw new ForbiddenException('Dealership ID is required');
    }

    // Admin users can access any dealership
    const isAdmin = this.isAdminUser(user);

    if (isAdmin) {
      this.logger.debug(`Admin user ${user.id} granted access to dealership ${dealershipId}`);

      return true;
    }

    // Regular dealership users can only access their own dealership
    if (user.dealershipId !== dealershipId) {
      this.logger.warn(
        `User ${user.id} (dealership: ${user.dealershipId}) attempted to access dealership ${dealershipId}`,
      );

      throw new ForbiddenException('Access denied to this dealership');
    }

    this.logger.debug(`Dealership user ${user.id} granted access to own dealership ${dealershipId}`);

    return true;
  }

  private isAdminUser(user: CurrentUserData): boolean {
    return (
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER
    );
  }
}
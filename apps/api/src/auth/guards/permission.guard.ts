import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { CurrentUserData } from '../decorators/current-user.decorator';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  private readonly logger = new Logger(PermissionGuard.name);

  constructor(private reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      this.logger.debug('No permissions required for this route');

      return true;
    }

    const { user } = context
      .switchToHttp()
      .getRequest<{ user: CurrentUserData }>();

    if (!user) {
      this.logger.warn('No user found in request');

      return false;
    }

    if (!user.role?.permissions) {
      this.logger.warn(`User ${user.email} has no permissions defined`);

      return false;
    }

    const hasAllPermissions = requiredPermissions.every((permission) =>
      user.role.permissions.includes(permission),
    );

    this.logger.debug(
      `Permission check - User: ${user.email}, Required permissions: ${requiredPermissions.join(', ')}, User permissions: ${user.role.permissions.join(', ')}, Access: ${hasAllPermissions}`,
    );

    return hasAllPermissions;
  }
}

import { Request } from 'express';

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { CurrentUserData } from '../decorators/current-user.decorator';

interface RequestWithUser extends Request {
  user?: CurrentUserData;
}

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private readonly reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      this.logger.debug('No roles required for this route');

      return true;
    }

    const { user } = context.switchToHttp().getRequest<RequestWithUser>();

    if (!user) {
      this.logger.warn('No user found in request');

      return false;
    }

    const hasRole = requiredRoles.includes(user.role.name);

    this.logger.debug(
      `Role check - User: ${user.email}, Required roles: ${requiredRoles.join(', ')}, User role: ${user.role?.name}, Access: ${hasRole}`,
    );

    return hasRole;
  }
}

import { Request } from 'express';

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface CurrentUserData {
  id: string;
  email: string;
  dealershipId: string | null;
  role: {
    name: string;
    permissions: string[];
  };
  isTemporary?: boolean;
}

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): CurrentUserData => {
    const request = ctx.switchToHttp().getRequest<Request>();

    return request.user as CurrentUserData;
  },
);

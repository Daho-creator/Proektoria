import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

interface JwtPayload {
  sub: string;
  email: string;
  [key: string]: any;
}

interface RequestWithUser extends Request {
  user?: JwtPayload;
}

export const User = createParamDecorator(
  (
    data: keyof JwtPayload | undefined,
    ctx: ExecutionContext,
  ): JwtPayload | string | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    if (data) {
      return request.user?.[data] as string | undefined;
    }
    return request.user;
  },
);

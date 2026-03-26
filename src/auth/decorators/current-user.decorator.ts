import { createParamDecorator, ExecutionContext } from '@nestjs/common';

type RequestUser = {
  userId?: string;
};

type RequestWithUser = {
  user?: RequestUser;
};

export const CurrentUser = createParamDecorator(
  (data: keyof RequestUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);

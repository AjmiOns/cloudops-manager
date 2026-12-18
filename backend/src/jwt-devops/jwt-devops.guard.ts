import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Roles } from '../auth/generics/role.enum.js';

@Injectable()
export class JwtDevopsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (req.user.role === Roles.DEVOPS || req.user.role === Roles.ADMIN) {
      return true;
    }
    return false;
  }
}
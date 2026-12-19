import { IsEnum } from 'class-validator';
import { Roles } from '../../auth/generics/role.enum.js';

export class updateRoleDto {
  @IsEnum(Roles)
  role: Roles;
}
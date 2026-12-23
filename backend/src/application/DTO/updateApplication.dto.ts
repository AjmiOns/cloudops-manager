import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateApplicationDto {
  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status?: string;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  environmentId?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  serverId?: number;
}

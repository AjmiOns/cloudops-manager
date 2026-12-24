import { Max } from 'class-validator';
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
  @Max(2147483647)
  environmentId?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  serverId?: number;
}

import { Max } from 'class-validator';
import { IsIP } from 'class-validator';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateServerDto {
  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  provider?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  region?: string;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  cpu?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  ram?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  storage?: number;

  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  @IsIP()
  ip?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  projectId?: number;
}
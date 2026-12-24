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
  cpu?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  ram?: number;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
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
  projectId?: number;
}
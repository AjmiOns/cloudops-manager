import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class updateServerDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  provider?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  region?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  cpu?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  ram?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  storage?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  ip?: string;

  @IsOptional()
  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  projectId?: number;
}
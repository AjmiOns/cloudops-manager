import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class updateApplicationDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsOptional()
  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  environmentId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  serverId?: number;
}
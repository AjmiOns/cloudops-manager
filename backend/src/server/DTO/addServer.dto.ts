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

export class addServerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  provider: string;

  @IsString()
  @IsNotEmpty()
  region: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  cpu: number;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  ram: number;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  storage: number;

  @IsString()
  @IsNotEmpty()
  @IsIP()
  ip: string;

  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  projectId: number;
}
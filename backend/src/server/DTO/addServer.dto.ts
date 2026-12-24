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
  cpu: number;

  @IsInt()
  @Min(1)
  ram: number;

  @IsInt()
  @Min(1)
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
  projectId: number;
}
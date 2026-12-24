import { Max } from 'class-validator';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

export class addApplicationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  version: string;

  @IsString()
  @IsIn(['running', 'stopped', 'maintenance', 'error'])
  status: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  environmentId: number;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  serverId: number;
}
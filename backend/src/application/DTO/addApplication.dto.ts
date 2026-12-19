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
  environmentId: number;

  @IsInt()
  @Min(1)
  serverId: number;
}
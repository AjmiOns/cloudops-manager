import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class updateEnvironmentDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsIn(['dev', 'staging', 'prod'])
  type?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  projectId?: number;
}
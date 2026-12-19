import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class addEnvironmentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsIn(['dev', 'staging', 'prod'])
  type: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  projectId: number;
}
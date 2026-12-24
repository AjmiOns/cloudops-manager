import { Max } from 'class-validator';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateEnvironmentDto {
  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptionalNotNull()
  @IsString()
  @IsIn(['dev', 'staging', 'prod'])
  type?: string;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  projectId?: number;
}

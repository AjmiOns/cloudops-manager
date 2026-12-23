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
  projectId?: number;
}

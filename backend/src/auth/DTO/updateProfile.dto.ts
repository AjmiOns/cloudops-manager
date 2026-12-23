import { IsString, MinLength } from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateProfileDto {
  @IsOptionalNotNull()
  @IsString()
  @MinLength(2)
  fullName?: string;

  @IsOptionalNotNull()
  @IsString()
  @MinLength(8)
  password?: string;
}

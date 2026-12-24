import { Max } from 'class-validator';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateTeamDto {
  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptionalNotNull()
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2147483647, { each: true })
  memberIds?: number[];
}

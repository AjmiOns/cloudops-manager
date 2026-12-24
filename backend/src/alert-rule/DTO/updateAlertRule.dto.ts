import {
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { IsOptionalNotNull } from '../../common/is-optional-not-null.js';
export class updateAlertRuleDto {
  @IsOptionalNotNull()
  @IsString()
  @IsIn(['cpu', 'ram'])
  metricType?: string;

  @IsOptionalNotNull()
  @IsNumber()
  @Min(0)
  @Max(100)
  threshold?: number;

  @IsOptionalNotNull()
  @IsString()
  @IsIn(['info', 'warning', 'critical'])
  severity?: string;

  @IsOptionalNotNull()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  serverId?: number;
}

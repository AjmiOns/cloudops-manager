import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class updateAlertRuleDto {
  @IsOptional()
  @IsString()
  @IsIn(['cpu', 'ram'])
  metricType?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  threshold?: number;

  @IsOptional()
  @IsString()
  @IsIn(['info', 'warning', 'critical'])
  severity?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  serverId?: number;
}
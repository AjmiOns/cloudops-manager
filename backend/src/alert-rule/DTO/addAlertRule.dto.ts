import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class addAlertRuleDto {
  @IsString()
  @IsIn(['cpu', 'ram'])
  metricType: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  threshold: number;

  @IsString()
  @IsIn(['info', 'warning', 'critical'])
  severity: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  serverId: number;
}
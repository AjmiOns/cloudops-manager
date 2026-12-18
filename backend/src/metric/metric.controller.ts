import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { MetricService } from './metric.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';

@Controller('metrics')
@UseGuards(JwtAuthGuard)
export class MetricController {
  constructor(private metricService: MetricService) {}

  @Get('average')
  async average(
    @Query('range') range: string,
    @Query('environment') environment: string,
  ) {
    return await this.metricService.findAverage(range, environment);
  }
}
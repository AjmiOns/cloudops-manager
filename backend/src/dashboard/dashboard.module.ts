import { Module } from '@nestjs/common';
import { AlertModule } from '../alert/alert.module.js';
import { MetricModule } from '../metric/metric.module.js';
import { ServerModule } from '../server/server.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [ServerModule, AlertModule, MetricModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}

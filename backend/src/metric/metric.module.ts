import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricController } from './metric.controller.js';
import { MetricService } from './metric.service.js';
import { MetricEntity } from './entities/metric.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { AlertModule } from '../alert/alert.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([MetricEntity, ServerEntity, ApplicationEntity]),
    AlertModule,
  ],
  controllers: [MetricController],
  providers: [MetricService],
  exports: [MetricService],
})
export class MetricModule {}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServerController } from './server.controller.js';
import { ServerService } from './server.service.js';
import { ServerEntity } from './entities/server.entity.js';
import { MetricEntity } from '../metric/entities/metric.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { EnvironmentEntity } from '../environment/entities/environment.entity.js';
import { ProjectEntity } from '../project/entities/project.entity.js';
import { TeamEntity } from '../team/entities/team.entity.js';
import { MetricModule } from '../metric/metric.module.js';
import { AlertRuleEntity } from '../alert-rule/entities/alert-rule.entity.js';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ServerEntity,
      MetricEntity,
      ApplicationEntity,
      EnvironmentEntity,
      ProjectEntity,
      TeamEntity,
      AlertRuleEntity,
    ]),
    MetricModule,
  ],
  controllers: [ServerController],
  providers: [ServerService],
  exports: [ServerService],
})
export class ServerModule {}
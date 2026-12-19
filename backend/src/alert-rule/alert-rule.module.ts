import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRuleController } from './alert-rule.controller.js';
import { AlertRuleService } from './alert-rule.service.js';
import { AlertRuleEntity } from './entities/alert-rule.entity.js';
import { AlertEntity } from '../alert/entities/alert.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlertRuleEntity, AlertEntity, ServerEntity]),
  ],
  controllers: [AlertRuleController],
  providers: [AlertRuleService],
})
export class AlertRuleModule {}
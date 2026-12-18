import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertController } from './alert.controller.js';
import { AlertService } from './alert.service.js';
import { AlertEntity } from './entities/alert.entity.js';
import { AlertRuleEntity } from '../alert-rule/entities/alert-rule.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([AlertEntity, AlertRuleEntity])],
  controllers: [AlertController],
  providers: [AlertService],
  exports: [AlertService],
})
export class AlertModule {}
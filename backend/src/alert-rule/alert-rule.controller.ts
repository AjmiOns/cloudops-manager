import { ParseIdPipe } from '../common/parse-id.pipe.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AlertRuleService } from './alert-rule.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';
import { addAlertRuleDto } from './DTO/addAlertRule.dto.js';
import { updateAlertRuleDto } from './DTO/updateAlertRule.dto.js';

@Controller('alert-rules')
@UseGuards(JwtAuthGuard, JwtDevopsGuard)
export class AlertRuleController {
  constructor(private alertRuleService: AlertRuleService) {}

  @Get()
  async findAll() {
    return await this.alertRuleService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: number) {
    return await this.alertRuleService.findOne(id);
  }

  @Post()
  async create(@Body() newRule: addAlertRuleDto) {
    return await this.alertRuleService.create(newRule);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() changes: updateAlertRuleDto,
  ) {
    return await this.alertRuleService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id', ParseIdPipe) id: number,
    @Query('force') force: string,
  ) {
    await this.alertRuleService.remove(id, force === 'true');
  }
}
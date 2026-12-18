import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { AlertService } from './alert.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertController {
  constructor(private alertService: AlertService) {}

  @Get()
  async findAll() {
    return await this.alertService.findAll();
  }

  @Patch(':id/acknowledge')
  @UseGuards(JwtDevopsGuard)
  async acknowledge(@Param('id', ParseIntPipe) id: number) {
    return await this.alertService.acknowledge(id);
  }

  @Patch(':id/resolve')
  @UseGuards(JwtDevopsGuard)
  async resolve(@Param('id', ParseIntPipe) id: number) {
    return await this.alertService.resolve(id);
  }
}
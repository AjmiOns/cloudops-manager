import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ServerService } from './server.service.js';
import { MetricService } from '../metric/metric.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';
import { addServerDto } from './DTO/addServer.dto.js';
import { updateServerDto } from './DTO/updateServer.dto.js';

@Controller('servers')
@UseGuards(JwtAuthGuard)
export class ServerController {
  constructor(
    private serverService: ServerService,
    private metricService: MetricService,
  ) { }

  @Get()
  async findAll() {
    return await this.serverService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.serverService.findOne(id);
  }

  @Get(':id/metrics')
  async metrics(
    @Param('id', ParseIntPipe) id: number,
    @Query('range') range: string,
  ) {
    return await this.metricService.findByServer(id, range);
  }

  @Post()
  @UseGuards(JwtDevopsGuard)
  async create(@Body() newServer: addServerDto) {
    return await this.serverService.create(newServer);
  }

  @Patch(':id')
  @UseGuards(JwtDevopsGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() changes: updateServerDto,
  ) {
    return await this.serverService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtDevopsGuard)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Query('force') force: string,
  ) {
    await this.serverService.remove(id, force === 'true');
  }
}
import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ServerService } from './server.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';

@Controller('servers')
@UseGuards(JwtAuthGuard)
export class ServerController {
  constructor(private serverService: ServerService) {}

  @Get()
  async findAll() {
    return await this.serverService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.serverService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtDevopsGuard)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.serverService.remove(id);
  }
}
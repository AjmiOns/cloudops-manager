import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ServerService } from './server.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';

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
}
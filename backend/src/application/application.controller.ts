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
  UseGuards,
} from '@nestjs/common';
import { ApplicationService } from './application.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';
import { addApplicationDto } from './DTO/addApplication.dto.js';
import { updateApplicationDto } from './DTO/updateApplication.dto.js';

@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationController {
  constructor(private applicationService: ApplicationService) {}

  @Get()
  async findAll() {
    return await this.applicationService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.applicationService.findOne(id);
  }

  @Post()
  @UseGuards(JwtDevopsGuard)
  async create(@Body() newApplication: addApplicationDto) {
    return await this.applicationService.create(newApplication);
  }

  @Patch(':id')
  @UseGuards(JwtDevopsGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() changes: updateApplicationDto,
  ) {
    return await this.applicationService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtDevopsGuard)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.applicationService.remove(id);
  }
}

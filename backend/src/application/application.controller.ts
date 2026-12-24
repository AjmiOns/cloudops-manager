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
  async findOne(@Param('id', ParseIdPipe) id: number) {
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
    @Param('id', ParseIdPipe) id: number,
    @Body() changes: updateApplicationDto,
  ) {
    return await this.applicationService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtDevopsGuard)
  async remove(@Param('id', ParseIdPipe) id: number) {
    await this.applicationService.remove(id);
  }
}

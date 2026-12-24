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
import { EnvironmentService } from './environment.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtAdminGuard } from '../jwt-admin/jwt-admin.guard.js';
import { addEnvironmentDto } from './DTO/addEnvironment.dto.js';
import { updateEnvironmentDto } from './DTO/updateEnvironment.dto.js';

@Controller('environments')
@UseGuards(JwtAuthGuard)
export class EnvironmentController {
  constructor(private environmentService: EnvironmentService) {}

  @Get()
  async findAll() {
    return await this.environmentService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: number) {
    return await this.environmentService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAdminGuard)
  async create(@Body() newEnvironment: addEnvironmentDto) {
    return await this.environmentService.create(newEnvironment);
  }

  @Patch(':id')
  @UseGuards(JwtAdminGuard)
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() changes: updateEnvironmentDto,
  ) {
    return await this.environmentService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtAdminGuard)
  async remove(
    @Param('id', ParseIdPipe) id: number,
    @Query('force') force: string,
  ) {
    await this.environmentService.remove(id, force === 'true');
  }
}
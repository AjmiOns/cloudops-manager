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
import { ProjectService } from './project.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtAdminGuard } from '../jwt-admin/jwt-admin.guard.js';
import { addProjectDto } from './DTO/addProject.dto.js';
import { updateProjectDto } from './DTO/updateProject.dto.js';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(private projectService: ProjectService) {}

  @Get()
  async findAll() {
    return await this.projectService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: number) {
    return await this.projectService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAdminGuard)
  async create(@Body() newProject: addProjectDto) {
    return await this.projectService.create(newProject);
  }

  @Patch(':id')
  @UseGuards(JwtAdminGuard)
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() changes: updateProjectDto,
  ) {
    return await this.projectService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtAdminGuard)
  async remove(
    @Param('id', ParseIdPipe) id: number,
    @Query('force') force: string,
  ) {
    await this.projectService.remove(id, force === 'true');
  }
}
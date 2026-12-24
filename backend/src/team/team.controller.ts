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
import { TeamService } from './team.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtAdminGuard } from '../jwt-admin/jwt-admin.guard.js';
import { addTeamDto } from './DTO/addTeam.dto.js';
import { updateTeamDto } from './DTO/updateTeam.dto.js';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private teamService: TeamService) {}

  @Get()
  async findAll() {
    return await this.teamService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: number) {
    return await this.teamService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAdminGuard)
  async create(@Body() newTeam: addTeamDto) {
    return await this.teamService.create(newTeam);
  }

  @Patch(':id')
  @UseGuards(JwtAdminGuard)
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() changes: updateTeamDto,
  ) {
    return await this.teamService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(JwtAdminGuard)
  async remove(@Param('id', ParseIdPipe) id: number) {
    await this.teamService.remove(id);
  }
}
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { UserService } from './user.service.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { JwtAdminGuard } from '../jwt-admin/jwt-admin.guard.js';
import { updateProfileDto } from './DTO/updateProfile.dto.js';
import { updateRoleDto } from './DTO/updateRole.dto.js';

interface AuthedRequest extends Request {
  user: { id: number; role: string };
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  // Déclarée avant ':id' ; accessible à tous les rôles.
  @Patch('me')
  async updateProfile(
    @Body() changes: updateProfileDto,
    @Req() request: AuthedRequest,
  ) {
    return await this.userService.updateProfile(request.user.id, changes);
  }

  @Get()
  @UseGuards(JwtAdminGuard)
  async findAll() {
    return await this.userService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAdminGuard)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAdminGuard)
  async updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() changes: updateRoleDto,
    @Req() request: AuthedRequest,
  ) {
    return await this.userService.updateRole(id, changes, request.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAdminGuard)
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthedRequest,
  ) {
    await this.userService.remove(id, request.user.id);
  }
}
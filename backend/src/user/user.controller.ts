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
import { updateRoleDto } from './DTO/updateRole.dto.js';

interface AuthedRequest extends Request {
  user: { id: number; role: string };
}

@Controller('users')
@UseGuards(JwtAuthGuard, JwtAdminGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  async findAll() {
    return await this.userService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  async updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() changes: updateRoleDto,
    @Req() request: AuthedRequest,
  ) {
    return await this.userService.updateRole(id, changes, request.user.id);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthedRequest,
  ) {
    await this.userService.remove(id, request.user.id);
  }
}
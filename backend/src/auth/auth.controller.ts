import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { addUserDto } from './DTO/addUser.dto.js';
import { loginUserDto } from './DTO/loginUser.dto.js';
import { updateProfileDto } from './DTO/updateProfile.dto.js';
import { JwtAuthGuard } from '../jwt-auth-guard/jwt-auth-guard.guard.js';
import { Throttle } from '@nestjs/throttler';
import { LoginThrottlerGuard } from './login-throttler.guard.js';

interface AuthedRequest extends Request {
  user: { id: number; role: string };
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('signup')
  async signup(@Body() newUser: addUserDto) {
    return await this.authService.register(newUser);
  }

  @Post('signin')
  @UseGuards(LoginThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  async signin(@Body() userLog: loginUserDto) {
    const token = await this.authService.login(userLog);
    return { access_token: token };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() request: AuthedRequest) {
    return await this.authService.getProfile(request.user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() request: AuthedRequest,
    @Body() changes: updateProfileDto,
  ) {
    return await this.authService.updateProfile(request.user.id, changes);
  }
}

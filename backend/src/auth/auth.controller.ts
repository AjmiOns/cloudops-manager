import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { addUserDto } from './DTO/addUser.dto.js';
import { loginUserDto } from './DTO/loginUser.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  async signup(@Body() newUser: addUserDto) {
    return await this.authService.register(newUser);
  }

  @Post('signin')
  @HttpCode(200)
  async signin(@Body() userLog: loginUserDto) {
    const token = await this.authService.login(userLog);
    return { access_token: token };
  }
}
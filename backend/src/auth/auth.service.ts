import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserEntity } from './entities/user.entity.js';
import { Roles } from './generics/role.enum.js';
import { addUserDto } from './DTO/addUser.dto.js';
import { loginUserDto } from './DTO/loginUser.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
    private jwtService: JwtService,
  ) {}

  async register(newUser: addUserDto) {
    const existingUser = await this.userRepo.findOne({
      where: { email: newUser.email },
    });
    if (existingUser) {
      throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
    }

    let assignedRole = Roles.VIEWER;
    if ((await this.userRepo.count()) === 0) {
      assignedRole = Roles.ADMIN;
    }

    const userCreated = this.userRepo.create({
      email: newUser.email,
      fullName: newUser.fullName,
      password: await bcrypt.hash(newUser.password, 10),
      role: assignedRole,
    });
    const savedUser = await this.userRepo.save(userCreated);

    return {
      id: savedUser.id,
      email: savedUser.email,
      fullName: savedUser.fullName,
      role: savedUser.role,
    };
  }

  async login(userLog: loginUserDto) {
    const selectedUser = await this.userRepo.findOne({
      where: { email: userLog.email },
    });
    if (!selectedUser) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    }

    const passwordIsValid = await bcrypt.compare(
      userLog.password,
      selectedUser.password,
    );
    if (!passwordIsValid) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    }

    return this.jwtService.sign({
      id: selectedUser.id,
      email: selectedUser.email,
      fullName: selectedUser.fullName,
      role: selectedUser.role,
    });
  }
}
import {
  ConflictException,
  Injectable,
  NotFoundException,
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
import { updateProfileDto } from './DTO/updateProfile.dto.js';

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

  async getProfile(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
    }
    return this.buildView(user);
  }

  async updateProfile(id: number, dto: updateProfileDto) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
    }

    if (dto.fullName !== undefined) {
      user.fullName = dto.fullName;
    }
    if (dto.password !== undefined) {
      user.password = await bcrypt.hash(dto.password, 10);
    }

    await this.userRepo.save(user);
    return this.buildView(user);
  }

  private buildView(user: UserEntity) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  }
}

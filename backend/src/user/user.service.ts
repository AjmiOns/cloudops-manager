import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../auth/entities/user.entity.js';
import * as bcrypt from 'bcrypt';
import { updateProfileDto } from './DTO/updateProfile.dto.js';
import { updateRoleDto } from './DTO/updateRole.dto.js';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
  ) {}

  async findAll() {
    const users = await this.userRepo.find({ order: { id: 'ASC' } });
    return users.map((user) => this.buildView(user));
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
    }
    return this.buildView(user);
  }

  async updateProfile(id: number, dto: updateProfileDto) {
    const user = await this.userRepo.findOneByOrFail({ id });
    if (dto.fullName) user.fullName = dto.fullName;
    if (dto.password) user.password = await bcrypt.hash(dto.password, 10);
    await this.userRepo.save(user);
    return this.buildView(user);
  }

  async updateRole(id: number, dto: updateRoleDto, currentUserId: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
    }

    if (id === currentUserId) {
      throw new ConflictException(
        `Vous ne pouvez pas modifier votre propre rôle.`,
      );
    }

    user.role = dto.role;
    await this.userRepo.save(user);
    return this.buildView(user);
  }

  async remove(id: number, currentUserId: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
    }

    if (id === currentUserId) {
      throw new ConflictException(
        `Vous ne pouvez pas supprimer votre propre compte.`,
      );
    }

    await this.userRepo.delete({ id });
  }

  private buildView(user: UserEntity) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
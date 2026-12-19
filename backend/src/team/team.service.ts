import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { TeamEntity } from './entities/team.entity.js';
import { UserEntity } from '../auth/entities/user.entity.js';
import { addTeamDto } from './DTO/addTeam.dto.js';
import { updateTeamDto } from './DTO/updateTeam.dto.js';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(TeamEntity) private teamRepo: Repository<TeamEntity>,
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
  ) {}

  async findAll() {
    const teams = await this.teamRepo.find({
      relations: { members: true },
      order: { id: 'ASC' },
    });
    return teams.map((team) => this.buildView(team));
  }

  async findOne(id: number) {
    const team = await this.teamRepo.findOne({
      where: { id },
      relations: { members: true },
    });
    if (!team) {
      throw new NotFoundException(`L'équipe ${id} n'existe pas.`);
    }
    return this.buildView(team);
  }

  async create(dto: addTeamDto) {
    let members: UserEntity[] = [];
    if (dto.memberIds !== undefined) {
      members = await this.resolveMembers(dto.memberIds);
    }

    const teamCreated = this.teamRepo.create({
      name: dto.name,
      members: members,
    });
    const savedTeam = await this.teamRepo.save(teamCreated);
    return this.findOne(savedTeam.id);
  }

  async update(id: number, dto: updateTeamDto) {
    const team = await this.teamRepo.findOne({
      where: { id },
      relations: { members: true },
    });
    if (!team) {
      throw new NotFoundException(`L'équipe ${id} n'existe pas.`);
    }

    if (dto.name !== undefined) team.name = dto.name;

    if (dto.memberIds !== undefined) {
      team.members = await this.resolveMembers(dto.memberIds);
    }

    await this.teamRepo.save(team);
    return this.findOne(team.id);
  }

  async remove(id: number) {
    const team = await this.teamRepo.findOne({ where: { id } });
    if (!team) {
      throw new NotFoundException(`L'équipe ${id} n'existe pas.`);
    }
    await this.teamRepo.delete({ id });
  }

  private async resolveMembers(memberIds: number[]) {
    const users = await this.userRepo.find({ where: { id: In(memberIds) } });
    for (const id of memberIds) {
      if (!users.some((user) => user.id === id)) {
        throw new NotFoundException(`L'utilisateur ${id} n'existe pas.`);
      }
    }
    return users;
  }

  private buildView(team: TeamEntity) {
    return {
      id: team.id,
      name: team.name,
      members: team.members.map((member) => ({
        id: member.id,
        email: member.email,
        fullName: member.fullName,
        role: member.role,
      })),
    };
  }
}
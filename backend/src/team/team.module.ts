import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamController } from './team.controller.js';
import { TeamService } from './team.service.js';
import { TeamEntity } from './entities/team.entity.js';
import { UserEntity } from '../auth/entities/user.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([TeamEntity, UserEntity])],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
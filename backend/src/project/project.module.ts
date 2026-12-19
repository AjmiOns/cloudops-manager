import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectController } from './project.controller.js';
import { ProjectService } from './project.service.js';
import { ProjectEntity } from './entities/project.entity.js';
import { TeamEntity } from '../team/entities/team.entity.js';
import { EnvironmentEntity } from '../environment/entities/environment.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectEntity,
      TeamEntity,
      EnvironmentEntity,
      ApplicationEntity,
      ServerEntity,
    ]),
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
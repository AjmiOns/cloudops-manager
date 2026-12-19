import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnvironmentController } from './environment.controller.js';
import { EnvironmentService } from './environment.service.js';
import { EnvironmentEntity } from './entities/environment.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { ProjectEntity } from '../project/entities/project.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EnvironmentEntity,
      ApplicationEntity,
      ProjectEntity,
    ]),
  ],
  controllers: [EnvironmentController],
  providers: [EnvironmentService],
})
export class EnvironmentModule {}
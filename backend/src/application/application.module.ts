import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationController } from './application.controller.js';
import { ApplicationService } from './application.service.js';
import { ApplicationEntity } from './entities/application.entity.js';
import { EnvironmentEntity } from '../environment/entities/environment.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApplicationEntity,
      EnvironmentEntity,
      ServerEntity,
    ]),
  ],
  controllers: [ApplicationController],
  providers: [ApplicationService],
})
export class ApplicationModule {}

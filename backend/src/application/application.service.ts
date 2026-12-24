import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplicationEntity } from './entities/application.entity.js';
import { EnvironmentEntity } from '../environment/entities/environment.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';
import { addApplicationDto } from './DTO/addApplication.dto.js';
import { updateApplicationDto } from './DTO/updateApplication.dto.js';

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
    @InjectRepository(EnvironmentEntity)
    private environmentRepo: Repository<EnvironmentEntity>,
    @InjectRepository(ServerEntity) private serverRepo: Repository<ServerEntity>,
  ) {}

  async findAll() {
    const applications = await this.applicationRepo.find({
      relations: { environment: true, server: true },
      order: { id: 'ASC' },
    });
    return applications.map((application) => this.buildView(application));
  }

  async findOne(id: number) {
    const application = await this.applicationRepo.findOne({
      where: { id },
      relations: { environment: true, server: true },
    });
    if (!application) {
      throw new NotFoundException(`L'application ${id} n'existe pas.`);
    }
    return this.buildView(application);
  }

  async create(dto: addApplicationDto) {
    const environment = await this.environmentRepo.findOne({
      where: { id: dto.environmentId },
    });
    if (!environment) {
      throw new NotFoundException(
        `L'environnement ${dto.environmentId} n'existe pas.`,
      );
    }

    const server = await this.serverRepo.findOne({
      where: { id: dto.serverId },
    });
    if (!server) {
      throw new NotFoundException(`Le serveur ${dto.serverId} n'existe pas.`);
    }

    await this.checkSameProject(environment.id, server.id);

    const applicationCreated = this.applicationRepo.create({
      name: dto.name,
      version: dto.version,
      status: dto.status,
      environment: environment,
      server: server,
    });
    const savedApplication =
      await this.applicationRepo.save(applicationCreated);
    return this.buildView(savedApplication);
  }

  async update(id: number, dto: updateApplicationDto) {
    const application = await this.applicationRepo.findOne({
      where: { id },
      relations: { environment: true, server: true },
    });
    if (!application) {
      throw new NotFoundException(`L'application ${id} n'existe pas.`);
    }

    if (dto.name !== undefined) application.name = dto.name;
    if (dto.version !== undefined) application.version = dto.version;
    if (dto.status !== undefined) application.status = dto.status;

    if (dto.environmentId !== undefined) {
      const environment = await this.environmentRepo.findOne({
        where: { id: dto.environmentId },
      });
      if (!environment) {
        throw new NotFoundException(
          `L'environnement ${dto.environmentId} n'existe pas.`,
        );
      }
      application.environment = environment;
    }

    if (dto.serverId !== undefined) {
      const server = await this.serverRepo.findOne({
        where: { id: dto.serverId },
      });
      if (!server) {
        throw new NotFoundException(`Le serveur ${dto.serverId} n'existe pas.`);
      }
      application.server = server;
    }

    if (dto.environmentId !== undefined || dto.serverId !== undefined) {
      await this.checkSameProject(
        application.environment.id,
        application.server.id,
      );
    }

    await this.applicationRepo.save(application);
    return this.buildView(application);
  }

  async remove(id: number) {
    const application = await this.applicationRepo.findOne({ where: { id } });
    if (!application) {
      throw new NotFoundException(`L'application ${id} n'existe pas.`);
    }
    await this.applicationRepo.delete({ id });
  }

  // Un serveur rattaché à un projet n'accepte que les environnements de ce projet
  private async checkSameProject(environmentId: number, serverId: number) {
    const environment = await this.environmentRepo.findOne({
      where: { id: environmentId },
      relations: { project: true },
    });
    const server = await this.serverRepo.findOne({
      where: { id: serverId },
      relations: { project: true },
    });
    if (server?.project && environment?.project?.id !== server.project.id) {
      throw new BadRequestException(
        "L'environnement et le serveur doivent appartenir au même projet.",
      );
    }
  }

  private buildView(application: ApplicationEntity) {
    return {
      id: application.id,
      name: application.name,
      version: application.version,
      status: application.status,
      environment: application.environment
        ? {
            id: application.environment.id,
            name: application.environment.name,
            type: application.environment.type,
          }
        : null,
      server: application.server
        ? { id: application.server.id, name: application.server.name }
        : null,
    };
  }
}

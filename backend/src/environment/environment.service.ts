import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnvironmentEntity } from './entities/environment.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { ProjectEntity } from '../project/entities/project.entity.js';
import { addEnvironmentDto } from './DTO/addEnvironment.dto.js';
import { updateEnvironmentDto } from './DTO/updateEnvironment.dto.js';

@Injectable()
export class EnvironmentService {
  constructor(
    @InjectRepository(EnvironmentEntity)
    private environmentRepo: Repository<EnvironmentEntity>,
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
    @InjectRepository(ProjectEntity) private projectRepo: Repository<ProjectEntity>,
  ) {}

  async findAll() {
    const environments = await this.environmentRepo.find({
      relations: { project: true },
      order: { id: 'ASC' },
    });
    return environments.map((environment) => this.buildView(environment));
  }

  async findOne(id: number) {
    const environment = await this.environmentRepo.findOne({
      where: { id },
      relations: { project: true },
    });
    if (!environment) {
      throw new NotFoundException(`L'environnement ${id} n'existe pas.`);
    }
    return this.buildView(environment);
  }

  async create(dto: addEnvironmentDto) {
    let project: ProjectEntity | undefined;
    if (dto.projectId !== undefined) {
      project = await this.projectRepo.findOne({ where: { id: dto.projectId } });
      if (!project) {
        throw new NotFoundException(`Le projet ${dto.projectId} n'existe pas.`);
      }
    }

    const environmentCreated = this.environmentRepo.create({
      name: dto.name,
      type: dto.type,
      project: project,
    });
    const savedEnvironment =
      await this.environmentRepo.save(environmentCreated);
    return this.buildView(savedEnvironment);
  }

  async update(id: number, dto: updateEnvironmentDto) {
    const environment = await this.environmentRepo.findOne({
      where: { id },
      relations: { project: true },
    });
    if (!environment) {
      throw new NotFoundException(`L'environnement ${id} n'existe pas.`);
    }

    if (dto.name !== undefined) environment.name = dto.name;
    if (dto.type !== undefined) environment.type = dto.type;

    if (dto.projectId !== undefined) {
      const project = await this.projectRepo.findOne({
        where: { id: dto.projectId },
      });
      if (!project) {
        throw new NotFoundException(`Le projet ${dto.projectId} n'existe pas.`);
      }
      environment.project = project;
    }

    await this.environmentRepo.save(environment);
    return this.buildView(environment);
  }

  async remove(id: number, force: boolean) {
    const environment = await this.environmentRepo.findOne({ where: { id } });
    if (!environment) {
      throw new NotFoundException(`L'environnement ${id} n'existe pas.`);
    }

    const applications = await this.applicationRepo.find({
      where: { environment: { id } },
    });

    if (applications.length > 0 && !force) {
      throw new ConflictException(
        `Cet environnement contient ${applications.length} application(s). Utilisez ?force=true pour les supprimer aussi.`,
      );
    }

    if (applications.length > 0 && force) {
      await this.applicationRepo.remove(applications);
    }

    await this.environmentRepo.delete({ id });
  }

  private buildView(environment: EnvironmentEntity) {
    return {
      id: environment.id,
      name: environment.name,
      type: environment.type,
      project: environment.project
        ? { id: environment.project.id, name: environment.project.name }
        : null,
    };
  }
}
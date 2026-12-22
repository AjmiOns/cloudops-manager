import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ProjectEntity } from './entities/project.entity.js';
import { TeamEntity } from '../team/entities/team.entity.js';
import { EnvironmentEntity } from '../environment/entities/environment.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';
import { addProjectDto } from './DTO/addProject.dto.js';
import { updateProjectDto } from './DTO/updateProject.dto.js';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(ProjectEntity)
    private projectRepo: Repository<ProjectEntity>,
    @InjectRepository(TeamEntity) private teamRepo: Repository<TeamEntity>,
    @InjectRepository(EnvironmentEntity)
    private environmentRepo: Repository<EnvironmentEntity>,
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
    @InjectRepository(ServerEntity) private serverRepo: Repository<ServerEntity>,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async findAll() {
    const projects = await this.projectRepo.find({
      relations: { team: true },
      order: { id: 'ASC' },
    });
    return projects.map((project) => this.buildView(project));
  }

  async findOne(id: number) {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: { team: true },
    });
    if (!project) {
      throw new NotFoundException(`Le projet ${id} n'existe pas.`);
    }
    return this.buildView(project);
  }

  async create(dto: addProjectDto) {
    let team: TeamEntity | undefined;
    if (dto.teamId != null) {
      team = await this.teamRepo.findOne({ where: { id: dto.teamId } });
      if (!team) {
        throw new NotFoundException(`L'équipe ${dto.teamId} n'existe pas.`);
      }
    }

    const projectCreated = this.projectRepo.create({
      name: dto.name,
      description: dto.description,
      team: team,
    });
    const savedProject = await this.projectRepo.save(projectCreated);
    return this.buildView(savedProject);
  }

  async update(id: number, dto: updateProjectDto) {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: { team: true },
    });
    if (!project) {
      throw new NotFoundException(`Le projet ${id} n'existe pas.`);
    }

    if (dto.name !== undefined) project.name = dto.name;
    if (dto.description !== undefined) project.description = dto.description;

    if (dto.teamId === null) {
      project.team = null as unknown as TeamEntity;
    } else if (dto.teamId !== undefined) {
      const team = await this.teamRepo.findOne({ where: { id: dto.teamId } });
      if (!team) {
        throw new NotFoundException(`L'équipe ${dto.teamId} n'existe pas.`);
      }
      project.team = team;
    }

    await this.projectRepo.save(project);
    return this.buildView(project);
  }

  async remove(id: number, force: boolean) {
    const project = await this.projectRepo.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Le projet ${id} n'existe pas.`);
    }

    const environments = await this.environmentRepo.find({
      where: { project: { id } },
    });
    const environmentIds = environments.map((e) => e.id);

    let applications: ApplicationEntity[] = [];
    if (environmentIds.length > 0) {
      applications = await this.applicationRepo.find({
        where: { environment: { id: In(environmentIds) } },
      });
    }

    const serverCount = await this.serverRepo.count({
      where: { project: { id } },
    });

    if (applications.length > 0 && !force) {
      throw new ConflictException(
        `Ce projet contient ${environments.length} environnement(s) et ${applications.length} application(s). ${serverCount} serveur(s) seront détachés du projet. Utilisez ?force=true pour supprimer aussi les applications.`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      if (applications.length > 0) {
        await manager.getRepository(ApplicationEntity).remove(applications);
      }
      if (environments.length > 0) {
        await manager.getRepository(EnvironmentEntity).remove(environments);
      }
      await manager.getRepository(ProjectEntity).remove(project);
    });
  }

  private buildView(project: ProjectEntity) {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      team: project.team
        ? { id: project.team.id, name: project.team.name }
        : null,
    };
  }
}
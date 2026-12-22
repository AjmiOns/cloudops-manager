import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { ServerEntity } from './entities/server.entity.js';
import { MetricEntity } from '../metric/entities/metric.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { ProjectEntity } from '../project/entities/project.entity.js';
import { AlertRuleEntity } from '../alert-rule/entities/alert-rule.entity.js';
import { addServerDto } from './DTO/addServer.dto.js';
import { updateServerDto } from './DTO/updateServer.dto.js';

@Injectable()
export class ServerService {
  constructor(
    @InjectRepository(ServerEntity) private serverRepo: Repository<ServerEntity>,
    @InjectRepository(MetricEntity) private metricRepo: Repository<MetricEntity>,
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepo: Repository<ProjectEntity>,
    @InjectRepository(AlertRuleEntity)
    private alertRuleRepo: Repository<AlertRuleEntity>,
  ) {}

  async findAll() {
    const servers = await this.serverRepo.find({
      relations: { project: true },
      order: { id: 'ASC' },
    });
    return Promise.all(servers.map((server) => this.buildView(server)));
  }

  async findOne(id: number) {
    const server = await this.serverRepo.findOne({
      where: { id },
      relations: { project: true },
    });
    if (!server) {
      throw new NotFoundException(`Le serveur ${id} n'existe pas.`);
    }
    return this.buildView(server);
  }

  async create(dto: addServerDto) {
    let project: ProjectEntity | undefined;
    if (dto.projectId != null) {
      project = await this.projectRepo.findOne({ where: { id: dto.projectId } });
      if (!project) {
        throw new NotFoundException(`Le projet ${dto.projectId} n'existe pas.`);
      }
    }

    const serverCreated = this.serverRepo.create({
      name: dto.name,
      provider: dto.provider,
      region: dto.region,
      cpu: dto.cpu,
      ram: dto.ram,
      storage: dto.storage,
      ip: dto.ip,
      status: dto.status,
      project: project,
    });
    const savedServer = await this.serverRepo.save(serverCreated);
    return this.buildView(savedServer);
  }

  async update(id: number, dto: updateServerDto) {
    const server = await this.serverRepo.findOne({
      where: { id },
      relations: { project: true },
    });
    if (!server) {
      throw new NotFoundException(`Le serveur ${id} n'existe pas.`);
    }

    if (dto.name !== undefined) server.name = dto.name;
    if (dto.provider !== undefined) server.provider = dto.provider;
    if (dto.region !== undefined) server.region = dto.region;
    if (dto.cpu !== undefined) server.cpu = dto.cpu;
    if (dto.ram !== undefined) server.ram = dto.ram;
    if (dto.storage !== undefined) server.storage = dto.storage;
    if (dto.ip !== undefined) server.ip = dto.ip;
    if (dto.status !== undefined) server.status = dto.status;

    if (dto.projectId === null) {
      server.project = null as unknown as ProjectEntity;
    } else if (dto.projectId !== undefined) {
      const project = await this.projectRepo.findOne({
        where: { id: dto.projectId },
      });
      if (!project) {
        throw new NotFoundException(`Le projet ${dto.projectId} n'existe pas.`);
      }
      server.project = project;
    }

    await this.serverRepo.save(server);
    return this.buildView(server);
  }

  async remove(id: number, force: boolean) {
    const server = await this.serverRepo.findOne({ where: { id } });
    if (!server) {
      throw new NotFoundException(`Le serveur ${id} n'existe pas.`);
    }

    const applications = await this.applicationRepo.find({
      where: { server: { id } },
    });
    const rules = await this.alertRuleRepo.find({
      where: { server: { id } },
    });

    const parts: string[] = [];
    if (applications.length > 0)
      parts.push(`${applications.length} application(s)`);
    if (rules.length > 0)
      parts.push(`${rules.length} règle(s) d'alerte`);

    if (parts.length > 0 && !force) {
      throw new ConflictException(
        `Ce serveur contient ${parts.join(' et ')}. Utilisez ?force=true pour les supprimer aussi.`,
      );
    }

    if (force) {
      if (applications.length > 0) {
        await this.applicationRepo.remove(applications);
      }
      if (rules.length > 0) {
        await this.alertRuleRepo.remove(rules);
      }
    }

    await this.serverRepo.delete({ id });
  }

  private async buildView(server: ServerEntity) {
    const applications = await this.applicationRepo.find({
      where: { server: { id: server.id } },
      relations: { environment: true },
      order: { id: 'ASC' },
    });

    const lastMetric = await this.metricRepo.findOne({
      where: { server: { id: server.id } },
      order: { timestamp: 'DESC' },
    });

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentTotal = await this.metricRepo.count({
      where: { server: { id: server.id }, timestamp: MoreThanOrEqual(since) },
    });
    const recentUp = await this.metricRepo.count({
      where: {
        server: { id: server.id },
        timestamp: MoreThanOrEqual(since),
        isUp: true,
      },
    });

    return {
      id: server.id,
      name: server.name,
      provider: server.provider,
      region: server.region,
      cpu: server.cpu,
      ram: server.ram,
      storage: server.storage,
      ip: server.ip,
      status: server.status,
      uptime:
        recentTotal > 0
          ? Math.round((recentUp / recentTotal) * 10000) / 100
          : undefined,
      project: server.project
        ? { id: server.project.id, name: server.project.name }
        : null,
      apps: {
        total: applications.length,
        running: applications.filter((a) => a.status === 'running').length,
      },
      applications: applications.map((a) => ({
        id: a.id,
        name: a.name,
        status: a.status,
        environment: a.environment ? a.environment.type : null,
      })),
      lastMetric: lastMetric
        ? {
            cpuUsage: lastMetric.cpuUsage,
            ramUsage: lastMetric.ramUsage,
            isUp: lastMetric.isUp,
            timestamp: lastMetric.timestamp,
          }
        : undefined,
    };
  }
}
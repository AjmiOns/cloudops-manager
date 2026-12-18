import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { ServerEntity } from './entities/server.entity.js';
import { MetricEntity } from '../metric/entities/metric.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';

@Injectable()
export class ServerService {
  constructor(
    @InjectRepository(ServerEntity) private serverRepo: Repository<ServerEntity>,
    @InjectRepository(MetricEntity) private metricRepo: Repository<MetricEntity>,
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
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
  
  async remove(id: number) {
    const server = await this.serverRepo.findOne({ where: { id } });
    if (!server) {
        throw new NotFoundException(`Le serveur ${id} n'existe pas.`);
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
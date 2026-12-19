import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertRuleEntity } from './entities/alert-rule.entity.js';
import { AlertEntity } from '../alert/entities/alert.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';
import { addAlertRuleDto } from './DTO/addAlertRule.dto.js';
import { updateAlertRuleDto } from './DTO/updateAlertRule.dto.js';

@Injectable()
export class AlertRuleService {
  constructor(
    @InjectRepository(AlertRuleEntity)
    private alertRuleRepo: Repository<AlertRuleEntity>,
    @InjectRepository(AlertEntity)
    private alertRepo: Repository<AlertEntity>,
    @InjectRepository(ServerEntity)
    private serverRepo: Repository<ServerEntity>,
  ) {}

  async findAll() {
    const rules = await this.alertRuleRepo.find({
      relations: { server: true },
      order: { id: 'ASC' },
    });
    return rules.map((rule) => this.buildView(rule));
  }

  async findOne(id: number) {
    const rule = await this.alertRuleRepo.findOne({
      where: { id },
      relations: { server: true },
    });
    if (!rule) {
      throw new NotFoundException(`La règle d'alerte ${id} n'existe pas.`);
    }
    return this.buildView(rule);
  }

  async create(dto: addAlertRuleDto) {
    const server = await this.serverRepo.findOne({
      where: { id: dto.serverId },
    });
    if (!server) {
      throw new NotFoundException(`Le serveur ${dto.serverId} n'existe pas.`);
    }

    const ruleCreated = this.alertRuleRepo.create({
      metricType: dto.metricType,
      threshold: dto.threshold,
      severity: dto.severity,
      server: server,
    });
    const savedRule = await this.alertRuleRepo.save(ruleCreated);
    return this.buildView(savedRule);
  }

  async update(id: number, dto: updateAlertRuleDto) {
    const rule = await this.alertRuleRepo.findOne({
      where: { id },
      relations: { server: true },
    });
    if (!rule) {
      throw new NotFoundException(`La règle d'alerte ${id} n'existe pas.`);
    }

    if (dto.metricType !== undefined) rule.metricType = dto.metricType;
    if (dto.threshold !== undefined) rule.threshold = dto.threshold;
    if (dto.severity !== undefined) rule.severity = dto.severity;

    if (dto.serverId !== undefined) {
      const server = await this.serverRepo.findOne({
        where: { id: dto.serverId },
      });
      if (!server) {
        throw new NotFoundException(`Le serveur ${dto.serverId} n'existe pas.`);
      }
      rule.server = server;
    }

    await this.alertRuleRepo.save(rule);
    return this.buildView(rule);
  }

  async remove(id: number, force: boolean) {
    const rule = await this.alertRuleRepo.findOne({ where: { id } });
    if (!rule) {
      throw new NotFoundException(`La règle d'alerte ${id} n'existe pas.`);
    }

    const alerts = await this.alertRepo.find({ where: { rule: { id } } });

    if (alerts.length > 0 && !force) {
      throw new ConflictException(
        `Cette règle contient ${alerts.length} alerte(s). Utilisez ?force=true pour les supprimer aussi.`,
      );
    }

    if (alerts.length > 0 && force) {
      await this.alertRepo.remove(alerts);
    }

    await this.alertRuleRepo.delete({ id });
  }

  private buildView(rule: AlertRuleEntity) {
    return {
      id: rule.id,
      metricType: rule.metricType,
      threshold: rule.threshold,
      severity: rule.severity,
      server: rule.server
        ? { id: rule.server.id, name: rule.server.name }
        : null,
    };
  }
}
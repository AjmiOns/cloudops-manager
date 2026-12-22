import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertEntity } from './entities/alert.entity.js';
import { AlertRuleEntity } from '../alert-rule/entities/alert-rule.entity.js';
import { MetricEntity } from '../metric/entities/metric.entity.js';

@Injectable()
export class AlertService {
  constructor(
    @InjectRepository(AlertEntity) private alertRepo: Repository<AlertEntity>,
    @InjectRepository(AlertRuleEntity)
    private ruleRepo: Repository<AlertRuleEntity>,
  ) {}

  async findAll() {
    const alerts = await this.alertRepo.find({
      relations: { rule: { server: true } },
      order: { createdAt: 'DESC' },
    });
    return alerts.map((a) => this.buildView(a));
  }

  async acknowledge(id: number) {
    const alert = await this.findEntity(id);
    if (alert.status !== 'active') {
      throw new ConflictException(`L'alerte ${id} n'est pas active.`);
    }
    alert.status = 'acknowledged';
    await this.alertRepo.save(alert);
    return this.buildView(alert);
  }

  async resolve(id: number) {
    const alert = await this.findEntity(id);
    if (alert.status === 'resolved') {
      throw new ConflictException(`L'alerte ${id} est déjà résolue.`);
    }
    alert.status = 'resolved';
    await this.alertRepo.save(alert);
    return this.buildView(alert);
  }

  async evaluateMetric(metric: MetricEntity) {
    const rules = await this.ruleRepo.find({
      where: { server: { id: metric.server.id } },
    });
    if (rules.length === 0) return;

    const created: AlertEntity[] = [];
    for (const rule of rules) {
      const value =
        rule.metricType === 'cpu' ? metric.cpuUsage : metric.ramUsage;
      if (value > rule.threshold) {
        // Un seul incident ouvert par règle, pour ne pas inonder l'historique.
        const ouverte = await this.alertRepo.findOne({
          where: [
            { rule: { id: rule.id }, status: 'active' },
            { rule: { id: rule.id }, status: 'acknowledged' },
          ],
        });
        if (ouverte) continue;
        const label = rule.metricType === 'cpu' ? 'CPU' : 'Mémoire';
        const alert = this.alertRepo.create({
          message: `${label} au-dessus de ${rule.threshold} % (mesure : ${value} %)`,
          severity: rule.severity,
          status: 'active',
          rule,
        });
        created.push(alert);
      }
    }
    if (created.length > 0) {
      await this.alertRepo.save(created);
    }
  }

  private async findEntity(id: number) {
    const alert = await this.alertRepo.findOne({
      where: { id },
      relations: { rule: { server: true } },
    });
    if (!alert) {
      throw new NotFoundException(`L'alerte ${id} n'existe pas.`);
    }
    return alert;
  }

  private buildView(alert: AlertEntity) {
    return {
      id: alert.id,
      severity: alert.severity,
      status: alert.status,
      message: alert.message,
      createdAt: alert.createdAt,
      server: alert.rule?.server
        ? { id: alert.rule.server.id, name: alert.rule.server.name }
        : null,
    };
  }
}
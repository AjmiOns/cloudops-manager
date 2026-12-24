import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MetricEntity } from './entities/metric.entity.js';
import { ServerEntity } from '../server/entities/server.entity.js';
import { ApplicationEntity } from '../application/entities/application.entity.js';
import { AlertService } from '../alert/alert.service.js';
import { Between, LessThan, Repository } from 'typeorm';
import { Cron, CronExpression, Interval } from '@nestjs/schedule';

const RANGE_SPEC: { [key: string]: { points: number; stepMinutes: number } } = {
  '1h': { points: 60, stepMinutes: 1 },
  '6h': { points: 72, stepMinutes: 5 },
  '24h': { points: 96, stepMinutes: 15 },
};

// Valeur suivante d'une mesure (0 à 100) : on part de la mesure précédente et on bouge
// un peu, pour que les courbes restent lisibles au lieu de sauter d'une valeur à l'autre.
export function nextUsage(previous?: number): number {
  const value =
    previous === undefined
      ? 20 + Math.random() * 40
      : previous + (Math.random() * 2 - 1) * 8;
  return Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
}

@Injectable()
export class MetricService {
  private readonly logger = new Logger(MetricService.name);

  constructor(
    @InjectRepository(MetricEntity) private metricRepo: Repository<MetricEntity>,
    @InjectRepository(ServerEntity) private serverRepo: Repository<ServerEntity>,
    @InjectRepository(ApplicationEntity)
    private applicationRepo: Repository<ApplicationEntity>,
    private alertService: AlertService,
  ) {}

  async findByServer(serverId: number, range: string) {
    const server = await this.serverRepo.findOne({ where: { id: serverId } });
    if (!server) {
      throw new NotFoundException(`Le serveur ${serverId} n'existe pas.`);
    }

    const spec = RANGE_SPEC[range] ?? RANGE_SPEC['1h'];
    const stepMs = spec.stepMinutes * 60 * 1000;
    const windowStart = new Date(Date.now() - spec.points * stepMs);

    const metrics = await this.metricRepo.find({
      where: {
        server: { id: serverId },
        timestamp: Between(windowStart, new Date()),
      },
      order: { timestamp: 'ASC' },
    });
    return this.buildBuckets(metrics, windowStart, stepMs, spec.points);
  }

  async findAverage(range: string, environment?: string) {
    const spec = RANGE_SPEC[range] ?? RANGE_SPEC['1h'];
    const stepMs = spec.stepMinutes * 60 * 1000;
    const windowStart = new Date(Date.now() - spec.points * stepMs);
    const windowEnd = new Date();

    let metrics: MetricEntity[];
    if (environment) {
      const apps = await this.applicationRepo.find({
        where: { environment: { type: environment } },
        relations: { server: true },
      });
      const serverIds = new Set(apps.map((a) => a.server.id));
      const all = await this.metricRepo.find({
        where: { timestamp: Between(windowStart, windowEnd) },
        relations: { server: true },
      });
      metrics = all.filter((m) => serverIds.has(m.server.id));
    } else {
      metrics = await this.metricRepo.find({
        where: { timestamp: Between(windowStart, windowEnd) },
      });
    }

    return this.buildBuckets(metrics, windowStart, stepMs, spec.points);
  }

  @Interval(Number(process.env.METRICS_INTERVAL_MS) || 15000)
  async generateRandomMetrics() {
    const servers = await this.serverRepo.find();
    if (servers.length === 0) return;

    const now = new Date();
    const metrics = await Promise.all(
      servers.map(async (server) => {
        const isUp = server.status !== 'stopped' && server.status !== 'error';
        // On repart de la dernière mesure, sauf si le serveur vient de redémarrer.
        const last = isUp
          ? await this.metricRepo.findOne({
              where: { server: { id: server.id } },
              order: { timestamp: 'DESC' },
            })
          : null;
        const previous = last?.isUp ? last : null;
        return this.metricRepo.create({
          cpuUsage: isUp ? nextUsage(previous?.cpuUsage) : 0,
          ramUsage: isUp ? nextUsage(previous?.ramUsage) : 0,
          isUp,
          timestamp: now,
          server,
        });
      }),
    );
    const savedMetrics = await this.metricRepo.save(metrics);
    for (const metric of savedMetrics) {
      // Une règle en échec ne doit pas empêcher d'évaluer les autres serveurs.
      try {
        await this.alertService.evaluateMetric(metric);
      } catch (error) {
        this.logger.error(
          `Évaluation des alertes impossible pour le serveur ${metric.server.id}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async deleteOldMetrics() {
    const limit = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await this.metricRepo.delete({ timestamp: LessThan(limit) });
  }

  private buildBuckets(
    metrics: MetricEntity[],
    windowStart: Date,
    stepMs: number,
    points: number,
  ) {
    const buckets: MetricEntity[][] = [];
    for (let i = 0; i < points; i++) buckets.push([]);

    for (const metric of metrics) {
      const offsetMs = metric.timestamp.getTime() - windowStart.getTime();
      const index = Math.floor(offsetMs / stepMs);
      if (index >= 0 && index < points) buckets[index].push(metric);
    }

    const result = [];
    for (let i = 0; i < points; i++) {
      const bucket = buckets[i];
      if (bucket.length === 0) continue;

      let sumCpu = 0;
      let sumRam = 0;
      let upCount = 0;
      for (const m of bucket) {
        sumCpu += m.cpuUsage;
        sumRam += m.ramUsage;
        if (m.isUp) upCount++;
      }

      result.push({
        id: i + 1,
        cpuUsage: Math.round((sumCpu / bucket.length) * 10) / 10,
        ramUsage: Math.round((sumRam / bucket.length) * 10) / 10,
        isUp: upCount * 2 >= bucket.length,
        timestamp: new Date(windowStart.getTime() + i * stepMs),
      });
    }
    return result;
  }
}

import { Injectable } from '@nestjs/common';
import { AlertService } from '../alert/alert.service.js';
import { MetricService } from '../metric/metric.service.js';
import { ServerService } from '../server/server.service.js';

@Injectable()
export class DashboardService {
  constructor(
    private serverService: ServerService,
    private alertService: AlertService,
    private metricService: MetricService,
  ) {}

  async summary(range: string, environment?: string) {
    const [allServers, allAlerts, metrics] = await Promise.all([
      this.serverService.findAll(),
      this.alertService.findAll(),
      this.metricService.findAverage(range, environment),
    ]);

    const envsOf = (s: (typeof allServers)[number]) => [
      ...new Set(s.applications.map((a) => a.environment).filter(Boolean)),
    ];
    const servers = environment
      ? allServers.filter((s) => envsOf(s).includes(environment))
      : allServers;
    const byId = new Map(servers.map((s) => [s.id, s]));
    const alerts = allAlerts.filter(
      (a) => !environment || (a.server && byId.has(a.server.id)),
    );

    const sum = (f: (s: (typeof servers)[number]) => number) =>
      servers.reduce((t, s) => t + f(s), 0);
    const up = servers.filter((s) => s.lastMetric?.isUp);
    const average = (key: 'cpuUsage' | 'ramUsage') =>
      up.length
        ? Math.round(up.reduce((t, s) => t + s.lastMetric![key], 0) / up.length)
        : 0;
    const status = (v: string) => servers.filter((s) => s.status === v).length;
    const active = alerts.filter((a) => a.status === 'active');
    const open = (v: string) =>
      alerts.filter((a) => a.status !== 'resolved' && a.severity === v).length;

    return {
      servers: {
        total: servers.length,
        running: status('running'),
        maintenance: status('maintenance'),
        stopped: status('stopped'),
        error: status('error'),
      },
      alerts: {
        active: active.length,
        critical: active.filter((a) => a.severity === 'critical').length,
        openBySeverity: {
          critical: open('critical'),
          warning: open('warning'),
          info: open('info'),
        },
      },
      applications: {
        total: sum((s) => s.apps.total),
        running: sum((s) => s.apps.running),
      },
      availability: servers.length
        ? sum((s) => s.uptime ?? 100) / servers.length
        : 0,
      capacity: {
        cpu: sum((s) => s.cpu),
        ram: sum((s) => s.ram),
        storage: sum((s) => s.storage),
        averageCpu: average('cpuUsage'),
        averageRam: average('ramUsage'),
      },
      providers: [...new Set(servers.map((s) => s.provider))].map((name) => ({
        name,
        count: servers.filter((s) => s.provider === name).length,
      })),
      topServers: servers
        .filter((s) => s.status === 'running' && s.lastMetric)
        .sort((a, b) => b.lastMetric!.cpuUsage - a.lastMetric!.cpuUsage)
        .slice(0, 5)
        .map((s) => ({
          id: s.id,
          name: s.name,
          environments: envsOf(s),
          cpuUsage: s.lastMetric!.cpuUsage,
          ramUsage: s.lastMetric!.ramUsage,
        })),
      // findAll renvoie déjà les alertes de la plus récente à la plus ancienne
      recentAlerts: alerts.slice(0, 6).map((a) => {
        const server = a.server && allServers.find((s) => s.id === a.server!.id);
        return { ...a, environments: server ? envsOf(server) : [] };
      }),
      metrics,
    };
  }
}

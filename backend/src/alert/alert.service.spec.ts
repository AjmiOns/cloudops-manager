import { describe, expect, it, vi } from 'vitest';
import { AlertService } from './alert.service.js';

const evaluate = async (cpuUsage: number, openAlert: object | null) => {
  const alerts = {
    findOne: vi.fn().mockResolvedValue(openAlert),
    create: vi.fn((data) => data),
    save: vi.fn(),
  };
  const rules = {
    find: vi.fn().mockResolvedValue([
      { id: 1, metricType: 'cpu', threshold: 90, severity: 'critical' },
    ]),
  };
  const service = new AlertService(alerts as any, rules as any);
  await service.evaluateMetric({ cpuUsage, server: { id: 1 } } as any);
  return alerts.save;
};

describe('AlertService.evaluateMetric', () => {
  it('creates an alert above the threshold', async () => {
    expect(await evaluate(95, null)).toHaveBeenCalledOnce();
  });

  it('creates nothing below the threshold', async () => {
    expect(await evaluate(50, null)).not.toHaveBeenCalled();
  });

  it('does not duplicate an open alert', async () => {
    expect(await evaluate(95, { id: 7 })).not.toHaveBeenCalled();
  });
});

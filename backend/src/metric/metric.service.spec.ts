import { describe, expect, it, vi } from 'vitest';
import { MetricService, nextUsage } from './metric.service.js';

describe('nextUsage', () => {
  it('starts between 20 and 60', () => {
    for (let i = 0; i < 200; i++) {
      const value = nextUsage();
      expect(value).toBeGreaterThanOrEqual(20);
      expect(value).toBeLessThanOrEqual(60);
    }
  });

  it('moves by 8 points at most from the previous value', () => {
    let value = 50;
    for (let i = 0; i < 500; i++) {
      const next = nextUsage(value);
      expect(Math.abs(next - value)).toBeLessThanOrEqual(8.1);
      value = next;
    }
  });

  it('never leaves the 0 to 100 range', () => {
    for (let i = 0; i < 200; i++) {
      expect(nextUsage(100)).toBeLessThanOrEqual(100);
      expect(nextUsage(0)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('MetricService.generateRandomMetrics', () => {
  const build = (evaluate: ReturnType<typeof vi.fn>) => {
    const servers = [
      { id: 1, status: 'running' },
      { id: 2, status: 'running' },
    ];
    const metricRepo = {
      findOne: vi.fn().mockResolvedValue(null),
      create: vi.fn((data) => data),
      save: vi.fn(async (data) => data),
    };
    const serverRepo = { find: vi.fn().mockResolvedValue(servers) };
    const service = new MetricService(
      metricRepo as any,
      serverRepo as any,
      {} as any,
      { evaluateMetric: evaluate } as any,
    );
    return { service, metricRepo };
  };

  it('keeps evaluating the other servers when one evaluation fails', async () => {
    const evaluate = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue(undefined);
    const { service, metricRepo } = build(evaluate);
    await service.generateRandomMetrics();
    expect(metricRepo.save).toHaveBeenCalledOnce();
    expect(evaluate).toHaveBeenCalledTimes(2);
  });

  it('continues from the last measure of a running server', async () => {
    const { service, metricRepo } = build(vi.fn());
    metricRepo.findOne.mockResolvedValue({ isUp: true, cpuUsage: 70, ramUsage: 30 });
    await service.generateRandomMetrics();
    const saved = (metricRepo.save.mock.calls[0][0] as any[])[0];
    expect(Math.abs(saved.cpuUsage - 70)).toBeLessThanOrEqual(8.1);
    expect(Math.abs(saved.ramUsage - 30)).toBeLessThanOrEqual(8.1);
  });
});

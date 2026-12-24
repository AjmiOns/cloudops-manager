import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationService } from './application.service.js';

// environment 1 appartient au projet 1, environment 2 au projet 2.
// serveur 1 est dans le projet 1, serveur 2 n'a pas de projet.
const environments: Record<number, object> = {
  1: { id: 1, project: { id: 1 } },
  2: { id: 2, project: { id: 2 } },
};
const servers: Record<number, object> = {
  1: { id: 1, project: { id: 1 } },
  2: { id: 2, project: null },
};

const build = () => {
  const applications = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => ({ id: 10, ...data })),
  };
  const environmentRepo = {
    findOne: vi.fn(async ({ where }) => environments[where.id] ?? null),
  };
  const serverRepo = {
    findOne: vi.fn(async ({ where }) => servers[where.id] ?? null),
  };
  const service = new ApplicationService(
    applications as any,
    environmentRepo as any,
    serverRepo as any,
  );
  return { service, applications };
};

const dto = (environmentId: number, serverId: number) =>
  ({
    name: 'app',
    version: '1.0',
    status: 'running',
    environmentId,
    serverId,
  }) as any;

describe('ApplicationService.create (same project rule)', () => {
  it('accepts an environment of the same project as the server', async () => {
    const { service, applications } = build();
    await service.create(dto(1, 1));
    expect(applications.save).toHaveBeenCalledOnce();
  });

  it('rejects an environment of another project', async () => {
    const { service, applications } = build();
    await expect(service.create(dto(2, 1))).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(applications.save).not.toHaveBeenCalled();
  });

  it('accepts any environment when the server has no project', async () => {
    const { service, applications } = build();
    await service.create(dto(2, 2));
    expect(applications.save).toHaveBeenCalledOnce();
  });
});

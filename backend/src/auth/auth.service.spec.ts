import { describe, expect, it, vi } from 'vitest';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

const setup = (user: object | null, count = 0) => {
  const repo = {
    findOne: vi.fn().mockResolvedValue(user),
    count: vi.fn().mockResolvedValue(count),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => ({ id: 1, ...data })),
  };
  const jwt = { sign: vi.fn().mockReturnValue('token') };
  return new AuthService(repo as any, jwt as any);
};
const dto = { email: 'a@x.tn', fullName: 'Ali', password: 'password123' };

describe('AuthService', () => {
  it('makes the first account ADMIN, without returning the password', async () => {
    const result = await setup(null, 0).register(dto);
    expect(result.role).toBe('ADMIN');
    expect(result).not.toHaveProperty('password');
  });

  it('makes the next accounts VIEWER', async () => {
    expect((await setup(null, 1).register(dto)).role).toBe('VIEWER');
  });

  it('returns a token for the right password only', async () => {
    const service = setup({ id: 1, password: await bcrypt.hash('password123', 4) });
    await expect(service.login(dto)).resolves.toBe('token');
    await expect(service.login({ ...dto, password: 'wrong' })).rejects.toThrow(
      'incorrect',
    );
  });
});

import { describe, expect, it } from 'vitest';
import { JwtAdminGuard } from './jwt-admin.guard.js';
import { JwtDevopsGuard } from '../jwt-devops/jwt-devops.guard.js';

const context = (role: string) =>
  ({ switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }) }) as any;

describe('role guards', () => {
  it.each([
    ['ADMIN', true, true],
    ['DEVOPS', false, true],
    ['VIEWER', false, false],
  ])('%s: admin routes %s, devops routes %s', (role, admin, devops) => {
    expect(new JwtAdminGuard().canActivate(context(role))).toBe(admin);
    expect(new JwtDevopsGuard().canActivate(context(role))).toBe(devops);
  });
});

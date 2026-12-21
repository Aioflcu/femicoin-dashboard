import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getDemoUserAccountName, resolveDemoRole } from './demo-auth';

describe('demo login roles', () => {
  it('accepts the requested demo admin credentials', () => {
    assert.equal(resolveDemoRole('112233', '112233'), 'admin');
  });

  it('rejects admin login when either credential is incorrect', () => {
    assert.equal(resolveDemoRole('112233', 'wrong'), null);
    assert.equal(resolveDemoRole('wrong', '112233'), null);
  });

  it('accepts either configured demo user profile and preserves its display name', () => {
    const accounts = [
      { username: 'Linda kate Peter', password: 'demo-password-1' },
      { username: 'Fredickson smith', password: 'demo-password-2' },
    ];
    assert.equal(resolveDemoRole(' Linda kate Peter ', 'demo-password-1', accounts), 'user');
    assert.equal(resolveDemoRole('Fredickson smith', 'demo-password-2', accounts), 'user');
    assert.equal(getDemoUserAccountName('fredickson smith'), 'Fredickson smith');
  });

  it('rejects incorrect or unset demo profile passwords', () => {
    const accounts = [
      { username: 'Linda kate Peter', password: 'demo-password-1' },
      { username: 'Fredickson smith', password: '' },
    ];
    assert.equal(resolveDemoRole('Linda kate Peter', 'wrong-password', accounts), null);
    assert.equal(resolveDemoRole('Fredickson smith', '', accounts), null);
  });
});
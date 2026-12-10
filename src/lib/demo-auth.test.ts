import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveDemoRole } from './demo-auth';

describe('demo login roles', () => {
  it('accepts the requested demo admin credentials', () => {
    assert.equal(resolveDemoRole('112233', '112233'), 'admin');
  });

  it('rejects admin login when either credential is incorrect', () => {
    assert.equal(resolveDemoRole('112233', 'wrong'), null);
    assert.equal(resolveDemoRole('wrong', '112233'), null);
  });

  it('preserves the existing demo user login', () => {
    assert.equal(resolveDemoRole(' linda kate peter ', 'Mika'), 'user');
  });
});
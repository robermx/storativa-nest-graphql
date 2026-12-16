import { describe, expect, it } from 'vitest';
import { accountEmail } from './account-email.js';

describe('accountEmail', () => {
  it('normalizes equivalent addresses to the same throttle key', () => {
    const email = '  JOSE\u0301@EXAMPLE.COM ';
    expect(accountEmail({ body: { email } })).toBe('josé@example.com');
  });

  it('returns an empty key for missing or non-string emails', () => {
    expect(accountEmail({})).toBe('');
    expect(accountEmail({ body: { email: 42 } })).toBe('');
  });
});

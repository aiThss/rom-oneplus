import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyHubJwt } from '../lib/hub-jwt.ts';

function sign(payload: Record<string, unknown>, secret: string) {
  const b64url = (obj: unknown) =>
    Buffer.from(JSON.stringify(obj), 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `${header}.${body}.${sig}`;
}

void test('verifyHubJwt accepts valid short-lived admin.aiths.cloud JWT and rejects invalid tokens', () => {
  const secret = 'a'.repeat(64);
  const now = 1_800_000_000;
  const valid = sign(
    {
      iss: 'admin.aiths.cloud',
      aud: 'oneplus-rom',
      sub: 'admin',
      email: 'duongdanh245@gmail.com',
      iat: now,
      exp: now + 60,
    },
    secret,
  );

  const parsed = verifyHubJwt(valid, secret, now + 10);
  assert.ok(parsed);
  assert.equal(parsed.email, 'duongdanh245@gmail.com');

  // Expired
  assert.equal(verifyHubJwt(valid, secret, now + 61), null);
  // Wrong secret
  assert.equal(verifyHubJwt(valid, 'b'.repeat(64), now + 10), null);
  // Wrong audience
  const wrongAud = sign(
    {
      iss: 'admin.aiths.cloud',
      aud: 'check-in-love',
      sub: 'admin',
      iat: now,
      exp: now + 60,
    },
    secret,
  );
  assert.equal(verifyHubJwt(wrongAud, secret, now + 10), null);
  // Overly long TTL (> 180s)
  const longTtl = sign(
    {
      iss: 'admin.aiths.cloud',
      aud: 'oneplus-rom',
      sub: 'admin',
      iat: now,
      exp: now + 3600,
    },
    secret,
  );
  assert.equal(verifyHubJwt(longTtl, secret, now + 10), null);
});

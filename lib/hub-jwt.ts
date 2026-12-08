import { createHmac, timingSafeEqual } from 'node:crypto';

const HUB_ISSUER = 'admin.aiths.cloud';
const HUB_AUDIENCE = 'oneplus-rom';
const MAX_TOKEN_TTL_SECONDS = 180;

export type HubJwtPayload = {
  sub: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
  email?: string;
  jti?: string;
};

function decodeBase64Url(segment: string): Buffer {
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(segment.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64');
}

function encodeBase64Url(input: Buffer): string {
  return input
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function verifyHubJwt(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): HubJwtPayload | null {
  const trimmedSecret = secret.trim();
  if (!trimmedSecret || trimmedSecret.length < 32) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = parts;
  if (!headerSeg || !payloadSeg || !sigSeg) return null;

  try {
    const header = JSON.parse(decodeBase64Url(headerSeg).toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== 'HS256') return null;

    const expectedSig = encodeBase64Url(
      createHmac('sha256', trimmedSecret)
        .update(`${headerSeg}.${payloadSeg}`)
        .digest(),
    );
    const sigBuf = Buffer.from(sigSeg, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(
      decodeBase64Url(payloadSeg).toString('utf8'),
    ) as Partial<HubJwtPayload>;

    if (
      payload.iss !== HUB_ISSUER ||
      payload.aud !== HUB_AUDIENCE ||
      payload.sub !== 'admin' ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }

    if (
      payload.exp <= nowSeconds ||
      payload.iat > nowSeconds + 30 ||
      payload.exp - payload.iat > MAX_TOKEN_TTL_SECONDS
    ) {
      return null;
    }

    return payload as HubJwtPayload;
  } catch {
    return null;
  }
}

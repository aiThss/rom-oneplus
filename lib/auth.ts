import { platform } from '@/lib/platform';
import { verifyHubJwt } from './hub-jwt';

export { verifyHubJwt, type HubJwtPayload } from './hub-jwt';

export async function isAdmin(req: Request): Promise<boolean> {
  const secret = process.env.ADMIN_HUB_SECRET?.trim() || '';
  if (!secret) return false;
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  if (!token) return false;
  return verifyHubJwt(token, secret) !== null;
}

export function checkOrigin(req: Request) {
  if (req.headers.get('x-rom-csrf') !== '1') {
    throw new Error('Yêu cầu không cùng nguồn.');
  }

  const originHeader = req.headers.get('origin');
  let requestOrigin = originHeader ? originHeader.trim() : null;
  if (!requestOrigin) {
    const referer = req.headers.get('referer');
    if (referer) {
      try {
        requestOrigin = new URL(referer).origin;
      } catch {
        // ignore invalid referer URL
      }
    }
  }

  const allowed = new Set<string>();

  try {
    const pub = platform.publicOrigin;
    if (pub) {
      allowed.add(new URL(pub).origin.toLowerCase());
    }
  } catch {
    // ignore
  }

  const proto = req.headers.get('x-forwarded-proto') || 'https';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (host) {
    allowed.add(`${proto}://${host}`.toLowerCase());
    allowed.add(`https://${host}`.toLowerCase());
    allowed.add(`http://${host}`.toLowerCase());
  }

  try {
    allowed.add(new URL(req.url).origin.toLowerCase());
  } catch {
    // ignore
  }

  const cleanReqOrigin = requestOrigin
    ? requestOrigin.replace(/\/+$/, '').toLowerCase()
    : null;

  if (!cleanReqOrigin || !allowed.has(cleanReqOrigin)) {
    throw new Error('Yêu cầu không cùng nguồn.');
  }
}

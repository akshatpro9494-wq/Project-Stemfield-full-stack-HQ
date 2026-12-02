import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { createErrorResponse } from '../../lib/security.js';
import { hasCapability, type AdminCapability } from '../../lib/workflows.js';
import type { StaffMember, StaffRole } from '../../types/domain.js';
import type { StemfieldRepository } from '../repositories/repository.js';

export const SESSION_COOKIE_NAME = 'stemfield_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  jti: string;
  uid: string;
  email: string;
  role: StaffRole;
  isDemoSession: boolean;
  exp: number;
}

export class SessionService {
  private readonly secret: Buffer;
  private readonly revokedJtis = new Set<string>();

  constructor(configuredSecret?: string) {
    const raw =
      configuredSecret && configuredSecret.length >= 32
        ? configuredSecret
        : crypto.randomBytes(32).toString('hex');
    this.secret = Buffer.from(raw, 'utf-8');
  }

  signSession(member: StaffMember, isDemoSession: boolean): string {
    const payload: SessionPayload = {
      jti: crypto.randomUUID(),
      uid: member.uid,
      email: member.email,
      role: member.role,
      isDemoSession,
      exp: Date.now() + SESSION_TTL_MS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
    const sig = crypto.createHmac('sha256', this.secret).update(encoded).digest('base64url');
    return `${encoded}.${sig}`;
  }

  verifySessionToken(token: string | undefined): SessionPayload | null {
    if (!token || !token.includes('.')) return null;
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', this.secret)
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    try {
      const parsed = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf-8')
      ) as SessionPayload;
      if (!parsed.exp || Date.now() > parsed.exp) return null;
      if (this.revokedJtis.has(parsed.jti)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  revokeToken(token: string | undefined): void {
    const parsed = this.verifySessionToken(token);
    if (parsed) {
      this.revokedJtis.add(parsed.jti);
    }
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

export function setSessionCookieHeader(res: Response, token: string, isHttps: boolean): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookieHeader(res: Response, isHttps: boolean): void {
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function isRequestHttps(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') return proto.includes('https');
  return req.secure;
}

export function verifyCsrfMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host === host) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  return req.headers['x-requested-with'] === 'Stemfield-Client';
}

export interface AuthenticatedRequest extends Request {
  requestId?: string;
  staffMember?: StaffMember;
  sessionPayload?: SessionPayload;
}

export function createAuthMiddleware(
  sessionService: SessionService,
  repo: StemfieldRepository,
  requiredCapability?: AdminCapability
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const requestId = req.requestId || crypto.randomUUID();
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');

    if (!verifyCsrfMutation(req)) {
      res
        .status(403)
        .json(createErrorResponse('CSRF_REJECTED', 'Cross-origin mutation rejected.', requestId));
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    const payload = sessionService.verifySessionToken(token);
    if (!payload) {
      res
        .status(401)
        .json(createErrorResponse('UNAUTHENTICATED', 'Authentication is required.', requestId));
      return;
    }

    const staff = repo.getStaffByUid(payload.uid);
    if (!staff || !staff.active) {
      res
        .status(403)
        .json(createErrorResponse('FORBIDDEN', 'Account is not an active staff member.', requestId));
      return;
    }

    if (requiredCapability && !hasCapability(staff.role, requiredCapability)) {
      res
        .status(403)
        .json(
          createErrorResponse(
            'INSUFFICIENT_ROLE',
            'Your role does not permit this operation.',
            requestId
          )
        );
      return;
    }

    req.staffMember = staff;
    req.sessionPayload = payload;
    next();
  };
}

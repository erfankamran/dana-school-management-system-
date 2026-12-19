import { AuthenticatedUser, Role } from '../types';

export const normalizeDigits = (val: string): string => {
  return val
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s-]/g, '')
    .trim();
};

export const sanitizeText = (val: string, maxLength = 500): string => {
  const cleaned = val
    // Remove ASCII control characters except newline and tab
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength) : cleaned;
};

export const isSafeUrl = (url?: string): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed === '#' || trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return ['https:', 'http:', 'tel:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

// Salted SHA-256 hashing for local credential storage (never stores plaintext custom passwords)
export const hashPassword = async (password: string, salt: string): Promise<string> => {
  const payload = `daneshyar:${salt}:${password}`;
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    return `sha256$${hex}`;
  }
  // Synchronous non-secure context fallback
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = ((hash << 5) + hash + payload.charCodeAt(i)) >>> 0;
  }
  return `fb$${hash.toString(16)}`;
};

export const verifyPasswordHash = async (
  candidate: string,
  salt: string,
  storedHash: string
): Promise<boolean> => {
  const computed = await hashPassword(candidate, salt);
  if (computed.length !== storedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i++) {
    diff |= computed.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return diff === 0;
};

// Client-side login rate limiting to prevent rapid brute-force attempts
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;
const failedLoginTracker = new Map<string, { count: number; lockedUntil: number }>();

export const checkLoginThrottle = (
  key: string
): { blocked: boolean; retryAfterSec: number } => {
  const entry = failedLoginTracker.get(key);
  if (!entry) return { blocked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return {
      blocked: true,
      retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000)
    };
  }
  if (entry.lockedUntil !== 0 && entry.lockedUntil <= now) {
    failedLoginTracker.delete(key);
  }
  return { blocked: false, retryAfterSec: 0 };
};

export const recordFailedLoginAttempt = (key: string): void => {
  const prev = failedLoginTracker.get(key) || { count: 0, lockedUntil: 0 };
  const nextCount = prev.count + 1;
  failedLoginTracker.set(key, {
    count: nextCount,
    lockedUntil: nextCount >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0
  });
};

export const clearFailedLoginAttempts = (key: string): void => {
  failedLoginTracker.delete(key);
};

const VALID_ROLES: readonly Role[] = ['admin', 'teacher', 'student', 'parent'];

export const parseAndValidateSession = (
  rawJson: string | null,
  verifyUserRecord: (user: AuthenticatedUser) => boolean
): AuthenticatedUser | null => {
  if (!rawJson) return null;
  try {
    const parsed = JSON.parse(rawJson) as Partial<AuthenticatedUser>;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      typeof parsed.entityId !== 'string' ||
      typeof parsed.nationalCode !== 'string' ||
      !parsed.role ||
      !VALID_ROLES.includes(parsed.role)
    ) {
      return null;
    }
    const candidate = parsed as AuthenticatedUser;
    if (!verifyUserRecord(candidate)) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
};

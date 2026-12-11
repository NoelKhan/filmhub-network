// Hand-rolled input checks: each returns the clean value or throws a 400 that names the field.
import { badRequest, type Json } from './http.ts';

export function str(body: Json, field: string, opts: { min?: number; max: number; optional?: boolean }): string {
  const raw = body[field];
  if (raw === undefined || raw === null) {
    if (opts.optional) return '';
    throw badRequest(`${field} is required`);
  }
  if (typeof raw !== 'string') throw badRequest(`${field} must be a string`);
  const v = raw.trim();
  const min = opts.min ?? (opts.optional ? 0 : 1);
  if (v.length < min) throw badRequest(`${field} must be at least ${min} characters`);
  if (v.length > opts.max) throw badRequest(`${field} must be at most ${opts.max} characters`);
  return v;
}

export function oneOf<T extends string>(body: Json, field: string, allowed: readonly T[], fallback?: T): T {
  const raw = body[field];
  if (raw === undefined && fallback !== undefined) return fallback;
  if (typeof raw !== 'string' || !allowed.includes(raw as T)) {
    throw badRequest(`${field} must be one of: ${allowed.join(', ')}`);
  }
  return raw as T;
}

export function int(body: Json, field: string, min: number, max: number): number {
  const raw = body[field];
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < min || raw > max) {
    throw badRequest(`${field} must be a whole number from ${min} to ${max}`);
  }
  return raw;
}

export function httpUrl(value: string, field: string): string {
  let u: URL;
  try {
    u = new URL(value);
  } catch {
    throw badRequest(`${field} must be a URL`);
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:')
    throw badRequest(`${field} must start with http:// or https://`);
  return u.toString();
}

export function isoDate(value: string, field: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw badRequest(`${field} must be a date like 2027-03-01`);
  }
  return value;
}

const HANDLE = /^[a-z0-9][a-z0-9-]{1,29}$/;
export function handle(value: string): string {
  const v = value.toLowerCase();
  if (!HANDLE.test(v)) throw badRequest('handle must be 2-30 lower-case letters, digits or dashes');
  return v;
}

export function email(value: string): string {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw badRequest('email is not valid');
  return value.toLowerCase();
}

export function stringList(body: Json, field: string, maxItems: number, maxLen: number): string[] | undefined {
  const raw = body[field];
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw) || raw.some((r) => typeof r !== 'string'))
    throw badRequest(`${field} must be a list of strings`);
  const list = [...new Set((raw as string[]).map((r) => r.trim()).filter(Boolean))];
  if (list.length > maxItems) throw badRequest(`${field} can hold at most ${maxItems} items`);
  if (list.some((r) => r.length > maxLen)) throw badRequest(`each ${field} item must be at most ${maxLen} characters`);
  return list;
}

export const idParam = (raw: string, what: string): number => {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) throw badRequest(`${what} id must be a positive whole number`);
  return n;
};

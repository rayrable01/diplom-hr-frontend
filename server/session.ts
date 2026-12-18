import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import type { User } from '../src/types/auth.ts';
const accounts = new Map<string, { user: User; hash: Buffer }>();
const sessions = new Map<string, User>();
export function register(email: string, password: string, fullName: string, role: User['role']) {
  const key = email.toLowerCase();
  if (accounts.has(key)) return;
  const user = {
    id: accounts.size + 1,
    email: key,
    role,
    fullName,
    createdAt: new Date().toISOString(),
  };
  accounts.set(key, { user, hash: scryptSync(password, key, 32) });
  return user;
}
register('candidate@example.com', 'demo123', 'Иван Иванов', 'candidate');
register('hr@example.com', 'demo123', 'Мария Орлова', 'hr');
export function login(email: string, password: string, res: Response) {
  const account = accounts.get(email.toLowerCase());
  if (!account || !timingSafeEqual(account.hash, scryptSync(password, account.user.email, 32)))
    return;
  const token = randomUUID();
  sessions.set(token, account.user);
  res.cookie('demoSession', token, { httpOnly: true, sameSite: 'lax' });
  return account.user;
}
export function sessionId(req: Request) {
  return req.headers.cookie?.match(/(?:^|; *)demoSession=([^;]+)/)?.[1] ?? '';
}
export function current(req: Request) {
  return sessions.get(sessionId(req));
}
export function logout(req: Request) {
  sessions.delete(sessionId(req));
}

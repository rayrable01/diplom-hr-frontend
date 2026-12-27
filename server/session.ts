import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Request, Response } from 'express';
import type { User } from '../src/types/auth';

const createdAt = '2026-03-01T12:00:00Z';
const sessionLifetime = 8 * 60 * 60 * 1000;
const sessions = new Map<string, { userId: number; expiresAt: number }>();

export const users: User[] = [
  {
    id: 1,
    email: 'candidate@example.com',
    role: 'candidate',
    fullName: 'Иван Иванов',
    city: 'Москва',
    createdAt,
  },
  {
    id: 2,
    email: 'hr@example.com',
    role: 'hr',
    fullName: 'Анна Петрова',
    city: 'Москва',
    createdAt,
  },
];

const deriveKey = promisify(scrypt);

const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const hash = (await deriveKey(password, salt, 64)) as Buffer;

  return { salt, hash };
};

const unknownAccountHash = hashPassword(randomUUID());
const credentials = new Map([
  [1, hashPassword('Candidate2026!')],
  [2, hashPassword('Recruiter2026!')],
]);

export const authenticate = async (email: string, password: string) => {
  const user = users.find((account) => account.email === email);
  const stored = await (user ? credentials.get(user.id) : unknownAccountHash);

  if (!stored) return;

  const hash = (await deriveKey(password, stored.salt, 64)) as Buffer;

  return timingSafeEqual(hash, stored.hash) ? user : undefined;
};

export const createAccount = async (
  profile: Pick<User, 'email' | 'role' | 'fullName'>,
  password: string,
) => {
  const passwordHash = await hashPassword(password);

  if (users.some((user) => user.email === profile.email)) return;

  const user = { ...profile, id: users.length + 1, createdAt: new Date().toISOString() };

  credentials.set(user.id, Promise.resolve(passwordHash));
  users.push(user);

  return user;
};

const getSessionId = (request: Request) =>
  request.headers.cookie?.match(/(?:^|; *)hrSession=([^;]+)/)?.[1];

export const currentUser = (request: Request) => {
  const sessionId = getSessionId(request);

  if (!sessionId) return;

  const session = sessions.get(sessionId);

  if (!session) return;

  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);

    return;
  }

  return users.find((user) => user.id === session.userId);
};

export const startSession = (request: Request, response: Response, user: User) => {
  const previousSession = getSessionId(request);
  const sessionId = randomUUID();

  if (previousSession) sessions.delete(previousSession);

  sessions.set(sessionId, { userId: user.id, expiresAt: Date.now() + sessionLifetime });
  response.cookie('hrSession', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.secure,
    maxAge: sessionLifetime,
  });
};

export const endSession = (request: Request, response: Response) => {
  const sessionId = getSessionId(request);

  if (sessionId) sessions.delete(sessionId);

  response.clearCookie('hrSession');
};

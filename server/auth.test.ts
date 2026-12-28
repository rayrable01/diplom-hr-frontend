import express from 'express';
import { once } from 'node:events';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { authRouter } from './endpoints/auth';
import { candidateRouter } from './endpoints/candidate';
import { loginRouter } from './endpoints/login';
import { recruiterRouter } from './endpoints/recruiter';
import { registerRouter } from './endpoints/register';

let server: Server;
let origin: string;

beforeAll(async () => {
  const app = express();

  app.use(
    express.json(),
    authRouter,
    loginRouter,
    registerRouter,
    candidateRouter,
    recruiterRouter,
  );
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const address = server.address();

  if (!address || typeof address === 'string') throw new Error('Не удалось запустить моковый API');

  origin = `http://127.0.0.1:${address.port}`;
});

afterAll(() => {
  server.close();
});

const request = (path: string, cookie = '', body?: object, method = body ? 'POST' : 'GET') =>
  fetch(`${origin}${path}`, {
    method,
    headers: { cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const getCookie = (response: Response) => {
  const cookie = response.headers.get('set-cookie');

  if (!cookie) throw new Error('Нет cookie сессии');

  expect(cookie).toContain('HttpOnly');
  return cookie.split(';')[0];
};

const candidate = { email: 'candidate@example.com', password: 'Candidate2026!' };
const recruiter = { email: 'hr@example.com', password: 'Recruiter2026!' };

describe('Сессии мокового API', () => {
  it('не выбирает пользователя по умолчанию и не принимает ID вместо сессии', async () => {
    expect(await (await request('/auth/me')).json()).toBeNull();
    expect(await (await request('/auth/me', 'hrSession=2')).json()).toBeNull();
    expect((await request('/candidate/resume')).status).toBe(401);
    expect((await request('/recruiter/1/progress')).status).toBe(401);
    expect((await request('/auth/demo', '', { role: 'hr' })).status).toBe(404);
  });

  it.each([candidate, recruiter])('отклоняет неверный пароль для $email', async ({ email }) => {
    const response = await request('/login', '', { email, password: 'incorrect' });

    expect(response.status).toBe(401);
    expect(response.headers.has('set-cookie')).toBe(false);
  });

  it('отделяет сессию соискателя от сессии HR и отзывает её при выходе', async () => {
    const candidateCookie = getCookie(await request('/login', '', candidate));
    const recruiterCookie = getCookie(await request('/login', '', recruiter));

    expect((await request('/candidate/resume', candidateCookie)).status).toBe(200);
    expect((await request('/recruiter/1/progress', candidateCookie)).status).toBe(403);
    expect((await request('/candidate/resume', recruiterCookie)).status).toBe(403);
    expect((await request('/recruiter/1/progress', recruiterCookie)).status).toBe(200);

    const profile = await request('/auth/me', candidateCookie, { role: 'hr', id: 2 }, 'PATCH');

    expect(await profile.json()).toMatchObject({ role: 'candidate', id: 1 });
    expect((await request('/auth/logout', candidateCookie, {})).status).toBe(204);
    expect(await (await request('/auth/me', candidateCookie)).json()).toBeNull();
    expect(await (await request('/auth/me', recruiterCookie)).json()).toMatchObject({ role: 'hr' });
  });

  it('после регистрации позволяет повторный вход только с заданным паролем', async () => {
    const account = {
      email: 'new@example.test',
      password: 'new-password',
      role: 'candidate',
      fullName: 'Ирина Волкова',
    };
    const registration = await request('/register', '', account);

    expect(registration.status).toBe(201);
    expect(await registration.json()).not.toHaveProperty('password');

    const cookie = getCookie(registration);

    await request('/auth/logout', cookie, {});
    expect((await request('/register', '', account)).status).toBe(409);
    expect((await request('/login', '', { ...account, password: 'incorrect' })).status).toBe(401);
    expect((await request('/login', '', account)).status).toBe(200);
  });

  it('завершает просроченную сессию', async () => {
    const cookie = getCookie(await request('/login', '', recruiter));
    const future = Date.now() + 9 * 60 * 60 * 1000;

    const clock = vi.spyOn(Date, 'now').mockReturnValue(future);

    try {
      expect(await (await request('/auth/me', cookie)).json()).toBeNull();
    } finally {
      clock.mockRestore();
    }
  });
});

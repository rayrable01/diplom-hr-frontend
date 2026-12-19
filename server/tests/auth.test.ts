import { describe, it, expect } from 'vitest';
import { setupMockServer } from './mockServer.ts';

const { request, login } = setupMockServer();
const profile = {
  email: 'new@example.com',
  password: 'demo123',
  role: 'candidate',
  fullName: 'Тест Тестов',
};
const register = (fields: object) => request('/register', '', 'POST', { ...profile, ...fields });

describe('Регистрация и сессия', () => {
  it.each(['candidate', 'hr'])(
    'регистрация %s требует отдельного входа и сохраняет роль',
    async (role) => {
      const email = role + '-new@example.com';
      const response = await register({ email, role });
      expect(response.status).toBe(201);
      expect(response.headers.has('set-cookie')).toBe(false);
      const user = await response.json();
      expect(user).toMatchObject({ email, role });
      expect(user).not.toHaveProperty('password');
      const cookie = await login(email);
      expect(await (await request('/auth/me', cookie)).json()).toEqual(user);
    },
  );
  it.each([{ role: 'admin' }, { email: 'нет почты' }, { password: '123' }, { fullName: '  ' }])(
    'не принимает %j',
    async (fields) => {
      expect((await register(fields)).status).toBe(422);
    },
  );
  it('не меняет роль повторной регистрацией того же email', async () => {
    expect((await register({ email: 'Candidate@example.com', role: 'hr' })).status).toBe(409);
    const cookie = await login('CANDIDATE@example.com');
    expect(await (await request('/auth/me', cookie)).json()).toMatchObject({ role: 'candidate' });
  });
  it.each(['candidate@example.com', 'missing@example.com'])(
    'ошибочный вход %s не создаёт сессию',
    async (email) => {
      const response = await request('/login', '', 'POST', { email, password: 'incorrect' });
      expect(response.status).toBe(401);
      expect(response.headers.has('set-cookie')).toBe(false);
    },
  );
  it('выход завершает только текущую сессию', async () => {
    const first = await login('candidate@example.com');
    const second = await login('candidate@example.com');
    expect((await request('/auth/logout', first, 'POST')).status).toBe(204);
    expect((await request('/auth/me', first)).status).toBe(401);
    expect((await request('/resumes/my', first)).status).toBe(403);
    expect((await request('/auth/me', second)).status).toBe(200);
    expect((await request('/auth/logout', first, 'POST')).status).toBe(204);
  });
});

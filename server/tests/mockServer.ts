import { once } from 'node:events';
import { beforeAll, expect } from 'vitest';
import { app } from '../app.ts';

export const setupMockServer = () => {
  const send = globalThis.fetch;
  let origin: string;
  beforeAll(async () => {
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Нет порта тестового сервера');
    origin = 'http://127.0.0.1:' + address.port;
    return () => {
      server.close();
      server.closeAllConnections();
    };
  });

  const request = (path: string, cookie = '', method = 'GET', body?: unknown) =>
    send(origin + path, {
      method,
      headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const login = async (email: string, password = 'demo123') => {
    const response = await request('/login', '', 'POST', { email, password });
    expect(response.status).toBe(200);
    const cookie = response.headers.get('set-cookie')?.split(';')[0];
    if (!cookie) throw new Error('Нет cookie после входа');
    return cookie;
  };

  return { request, login };
};

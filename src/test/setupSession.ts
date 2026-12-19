import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { setupMockServer } from '../../server/tests/mockServer';
import { store } from '@/store';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';

export const setupSession = () => {
  const { request, login } = setupMockServer();
  let cookie = '';

  beforeEach(() => {
    cookie = '';
    // jsdom не ведёт cookie для Node fetch. Передаём только сессию локального стаба.
    vi.stubGlobal('fetch', async (input: Request) => {
      const url = new URL(input.url);
      if (!url.pathname.startsWith('/api/')) throw new Error('Вне локального API');
      const text = await input.text();
      const response = await request(
        url.pathname.slice(4) + url.search,
        cookie,
        input.method,
        text ? JSON.parse(text) : undefined,
      );
      const session = response.headers.get('set-cookie');
      if (session) cookie = session.split(';')[0];
      return response;
    });
  });

  afterEach(() => {
    cleanup();
    store.dispatch(baseApi.util.resetApiState());
    vi.unstubAllGlobals();
  });

  return {
    signIn: async (role: 'candidate' | 'hr') => {
      cookie = await login(role + '@example.com');
    },
    signOut: async () => {
      await request('/auth/logout', cookie, 'POST');
    },
  };
};

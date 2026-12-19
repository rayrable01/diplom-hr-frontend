import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_URL } from './apiRouter';
import { RefreshResponseSchema } from '@/types/auth';

let token: string | undefined;
const request = fetchBaseQuery({
  baseUrl: API_URL,
  credentials: 'include',
  prepareHeaders(headers) {
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

export const fastApiQuery: typeof request = async (args, api, options) => {
  const send = (input: Parameters<typeof request>[0]) => request(input, api, options);
  if (api.endpoint === 'getMe') {
    // Сессия живёт в HttpOnly cookie. При проверке профиля заново получаем короткий токен.
    const refreshed = await send({ url: '/auth/refresh', method: 'POST' });
    if (refreshed.error) {
      token = undefined;
      return refreshed;
    }
    token = RefreshResponseSchema.parse(refreshed.data).accessToken;
  }
  const login = api.endpoint === 'login';
  const registration = api.endpoint === 'register';
  const input =
    (login || registration) && typeof args !== 'string'
      ? { ...args, url: '/auth' + args.url }
      : args;
  const result = await send(input);
  if (api.endpoint === 'logout' && !result.error) token = undefined;
  if (api.endpoint === 'resume' && result.error?.status === 404) return { data: null };
  return result;
};

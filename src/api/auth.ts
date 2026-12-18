import { baseApi } from './serviceApi/baseApiConfiguration';
import type { User } from '@/types/auth';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    logout: builder.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    getMe: builder.query<User, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
  }),
});

export const { useLogoutMutation, useGetMeQuery, useLazyGetMeQuery } = authApi;

export const useFetchMeQuery = useGetMeQuery;
export const useLazyFetchMeQuery = useLazyGetMeQuery;

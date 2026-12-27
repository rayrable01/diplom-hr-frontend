import { baseApi } from './serviceApi/baseApiConfiguration';
import type { User } from '@/types/auth';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    logout: builder.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),

    updateMe: builder.mutation<User, Partial<User>>({
      query: (body) => ({ url: '/auth/me', method: 'PATCH', body }),
      invalidatesTags: ['Auth'],
    }),

    getMe: builder.query<User | null, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
  }),
});

export const { useGetMeQuery, useLazyGetMeQuery, useLogoutMutation, useUpdateMeMutation } = authApi;

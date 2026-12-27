import { baseApi } from './serviceApi/baseApiConfiguration';
import { userSchema, type User } from '@/types/auth';
import type { AppDispatch } from '@/store';

const sessionSchema = userSchema.nullable();

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
        responseHandler: 'text',
        validateStatus: (response) => response.ok || response.status === 401,
      }),
    }),

    updateMe: builder.mutation<User, Partial<User>>({
      query: (body) => ({ url: '/auth/me', method: 'PATCH', body }),
      invalidatesTags: ['Auth'],
    }),

    getMe: builder.query<User | null, void>({
      queryFn: async (_arg, _api, _options, baseQuery) => {
        const response = await baseQuery('/auth/me');

        if (response.error) {
          const { error } = response;
          const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status;

          return status === 401 ? { data: null } : { error };
        }

        const session = sessionSchema.safeParse(response.data);

        if (!session.success) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Некорректный ответ проверки сессии' } };
        }

        return { data: session.data };
      },
      providesTags: ['Auth'],

      onQueryStarted: async (_arg, { dispatch, getCacheEntry, queryFulfilled, requestId }) => {
        const previous = getCacheEntry().data;
        const response = await queryFulfilled.catch(() => undefined);

        if (!response || previous === undefined || getCacheEntry().requestId !== requestId) return;

        const account = response.data;

        if (previous?.id !== account?.id || previous?.role !== account?.role) {
          dispatch(replaceSession(account));
        }
      },
    }),
  }),
});

export const replaceSession = (account: User | null) => (dispatch: AppDispatch) => {
  dispatch(authApi.util.resetApiState());
  dispatch(
    authApi.util.upsertQueryEntries([{ endpointName: 'getMe', arg: undefined, value: account }]),
  );
};

export const { useGetMeQuery, useLazyGetMeQuery, useLogoutMutation, useUpdateMeMutation } = authApi;

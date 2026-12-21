import { baseApi } from './serviceApi/baseApiConfiguration';
import { userSchema, type User } from '@/types/auth';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    logout: builder.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    getMe: builder.query<User, void>({
      query: () => '/auth/me',
      transformResponse: (response: unknown) => userSchema.parse(response),
      providesTags: ['Auth'],
      async onQueryStarted(_, { dispatch, getCacheEntry, queryFulfilled }) {
        const previous = getCacheEntry().data;
        if (!previous) return;
        // В другой вкладке могли выйти или сменить учётную запись.
        const current = await queryFulfilled.then(
          ({ data }) => data,
          () => undefined,
        );
        if (current?.id !== previous.id || current.role !== previous.role) {
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const { useLogoutMutation, useGetMeQuery, useLazyGetMeQuery } = authApi;

export const useFetchMeQuery = useGetMeQuery;
export const useLazyFetchMeQuery = useLazyGetMeQuery;

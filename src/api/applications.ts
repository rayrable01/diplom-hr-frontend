import { baseApi } from './serviceApi/baseApiConfiguration';
import {
  applicationSchema,
  applicationsResponseSchema,
  type Application,
  type ApplyApplicationRequest,
  type ChangeStatusRequest,
} from '@/types/applications';

const applicationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    myApplications: builder.query<Application[], void>({
      query: () => '/applications/my',
      transformResponse: (value: unknown) => applicationsResponseSchema.parse(value),
      providesTags: [{ type: 'Applications', id: 'my' }],
    }),
    applications: builder.query<Application[], string>({
      query: (id) => `/vacancies/${id}/applications`,
      transformResponse: (value: unknown) => applicationsResponseSchema.parse(value),
      providesTags: (items, _error, id) => [
        { type: 'Applications', id: `vacancy-${id}` },
        ...(items ?? []).map(({ id }) => ({ type: 'Applications' as const, id })),
      ],
    }),
    apply: builder.mutation<Application, ApplyApplicationRequest & { id: string }>({
      query: ({ id, ...body }) => ({ url: `/vacancies/${id}/apply`, method: 'POST', body }),
      transformResponse: (value: unknown) => applicationSchema.parse(value),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Applications', id: 'my' },
        { type: 'Applications', id: `vacancy-${id}` },
      ],
    }),
    changeStatus: builder.mutation<Application, ChangeStatusRequest & { id: number }>({
      query: ({ id, status }) => ({
        url: `/applications/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (value: unknown) => applicationSchema.parse(value),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Applications', id }],
    }),
  }),
});

export const {
  useMyApplicationsQuery,
  useApplicationsQuery,
  useApplyMutation,
  useChangeStatusMutation,
} = applicationsApi;

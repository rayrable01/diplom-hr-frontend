import { isFastApi } from '@/api/serviceApi/apiRouter';
import { apiVacancySchema } from '@/types/fastApi';
import {
  vacancyResponseSchema,
  vacancySchema,
  type Vacancy,
  type VacancyResponse,
  type VacancyParams,
  type CreateVacancyRequest,
} from '@/types/vacancies';
import { baseApi } from './serviceApi/baseApiConfiguration';

const vacanciesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVacancies: builder.query<VacancyResponse, VacancyParams>({
      query: (params) => ({
        url: '/vacancies',
        method: 'GET',
        params: {
          limit: isFastApi ? 100 : 20,
          offset: 0,
          ...params,
        },
      }),

      providesTags: ['Vacancies'],
      transformResponse: (response: unknown) => {
        return isFastApi
          ? apiVacancySchema.array().parse(response)
          : vacancyResponseSchema.parse(response);
      },
    }),
    publish: builder.mutation<Vacancy, CreateVacancyRequest>({
      query: (body) => ({
        url: '/vacancies',
        method: 'POST',
        body: isFastApi ? { ...body, company: undefined, status: 'open' } : body,
      }),
      transformResponse: (value: unknown) =>
        isFastApi ? apiVacancySchema.parse(value) : vacancySchema.parse(value),
      invalidatesTags: ['Vacancies'],
    }),
    archive: builder.mutation<void, string>({
      query: (id) => ({ url: `/vacancies/${id}`, method: 'DELETE' }),
      transformResponse: () => undefined,
      invalidatesTags: ['Vacancies'],
    }),
  }),
});

export const { useGetVacanciesQuery, usePublishMutation, useArchiveMutation } = vacanciesApi;

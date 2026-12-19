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
          limit: 20,
          offset: 0,
          ...params,
        },
      }),

      providesTags: ['Vacancies'],
      transformResponse: (response: unknown) => {
        return vacancyResponseSchema.parse(response);
      },
    }),
    publish: builder.mutation<Vacancy, CreateVacancyRequest>({
      query: (body) => ({ url: '/vacancies', method: 'POST', body }),
      transformResponse: (value: unknown) => vacancySchema.parse(value),
      invalidatesTags: ['Vacancies'],
    }),
    archive: builder.mutation<Vacancy, string>({
      query: (id) => ({ url: `/vacancies/${id}`, method: 'DELETE' }),
      transformResponse: (value: unknown) => vacancySchema.parse(value),
      invalidatesTags: ['Vacancies'],
    }),
  }),
});

export const { useGetVacanciesQuery, usePublishMutation, useArchiveMutation } = vacanciesApi;

import {
  vacancyResponseSchema,
  type Vacancy,
  type VacancyResponse,
  type CreateVacancyRequest,
} from '@/types/vacancies';
import { baseApi } from './serviceApi/baseApiConfiguration';

const vacanciesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVacancies: builder.query<VacancyResponse, 'mine' | void>({
      query: (scope) => (scope ? '/vacancies?scope=mine' : '/vacancies'),
      transformResponse: (response: unknown) => vacancyResponseSchema.parse(response),
      providesTags: ['Vacancies'],
    }),

    saveVacancy: builder.mutation<Vacancy, { id?: string; changes: Partial<CreateVacancyRequest> }>(
      {
        query: ({ id, changes }) => ({
          url: id ? `/vacancies/${id}` : '/vacancies',
          method: id ? 'PATCH' : 'POST',
          body: changes,
        }),
        invalidatesTags: ['Vacancies'],
      },
    ),
  }),
});

export const { useGetVacanciesQuery, useSaveVacancyMutation } = vacanciesApi;

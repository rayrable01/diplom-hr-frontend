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
      async queryFn(params, _api, _options, fetch) {
        const items: Vacancy[] = [];
        const limit = params.limit ?? 100;
        let offset = params.offset ?? 0;
        for (;;) {
          const response = await fetch({ url: '/vacancies', params: { ...params, limit, offset } });
          if (response.error) return { error: response.error };
          const page = (isFastApi ? apiVacancySchema.array() : vacancyResponseSchema).safeParse(
            response.data,
          );
          if (!page.success)
            return { error: { status: 'CUSTOM_ERROR', error: 'Некорректный ответ каталога' } };
          items.push(...page.data);
          if (!isFastApi || params.limit !== undefined || page.data.length < limit) break;
          offset += limit;
        }
        return { data: items };
      },
      providesTags: ['Vacancies'],
    }),
    publish: builder.mutation<Vacancy, CreateVacancyRequest>({
      query: (body) => ({
        url: '/vacancies',
        method: 'POST',
        body: isFastApi ? { ...body, status: 'open' } : body,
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

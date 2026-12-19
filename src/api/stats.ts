import z from 'zod';
import { baseApi } from './serviceApi/baseApiConfiguration';

const statsSchema = z.object({
  total: z.number(),
  scored: z.number(),
  shortlistCount: z.number(),
  averageScore: z.number().nullable(),
});
export const { useVacancyStatsQuery } = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    vacancyStats: builder.query<z.infer<typeof statsSchema>, string>({
      query: (id) => `/vacancies/${id}/stats`,
      transformResponse: (value: unknown) => statsSchema.parse(value),
      providesTags: (_data, _error, id) => [
        { type: 'Applications', id: 'vacancy-' + id },
        { type: 'Scores', id },
      ],
    }),
  }),
});

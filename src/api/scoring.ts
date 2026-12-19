import { isFastApi } from '@/api/serviceApi/apiRouter';
import { baseApi } from './serviceApi/baseApiConfiguration';
import {
  applicationScoreSchema,
  allApplicationsScoreResponseSchema,
  type ApplicationScore,
  type AllApplicationsScoreResponse,
  type RankRequest,
} from '@/types/scoring';

const scoringApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    scores: builder.query<ApplicationScore[], string>({
      query: (id) => `/vacancies/${id}/scores`,
      transformResponse: (value: unknown) => applicationScoreSchema.array().parse(value),
      providesTags: (_result, _error, id) => [{ type: 'Scores', id }],
    }),
    rank: builder.mutation<AllApplicationsScoreResponse, RankRequest>({
      query: ({ id, weights }) => ({
        url: `/vacancies/${id}/score-all`,
        method: 'POST',
        body: isFastApi ? undefined : { weights },
      }),
      transformResponse: (value: unknown) => allApplicationsScoreResponseSchema.parse(value),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Scores', id },
        { type: 'Applications', id: `vacancy-${id}` },
      ],
    }),
  }),
});

export const { useScoresQuery, useRankMutation } = scoringApi;

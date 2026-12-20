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
    scores: builder.query<ApplicationScore[], { id: string; applicationIds: number[] }>({
      async queryFn({ id, applicationIds }, _api, _options, fetch) {
        if (!isFastApi) {
          const result = await fetch(`/vacancies/${id}/scores`);
          if (result.error) return { error: result.error };
          return { data: applicationScoreSchema.array().parse(result.data) };
        }
        const data: ApplicationScore[] = [];
        for (const applicationId of applicationIds) {
          const result = await fetch(`/applications/${applicationId}/score`);
          if (result.error?.status === 404) continue;
          if (result.error) return { error: result.error };
          data.push(applicationScoreSchema.parse(result.data));
        }
        return { data };
      },
      providesTags: (_result, _error, { id }) => [{ type: 'Scores', id }],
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

import { baseApi } from './serviceApi/baseApiConfiguration';
import type { Application, ApplyRequest, Decision } from '@/types/applications';
import type {
  CandidateResumeResponse,
  UpdateCandidateResumeRequest,
} from '@/types/candidateResume';
import type { EvaluationRequest, Progress, Ranking } from '@/types/scoring';

const applicationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getResume: builder.query<CandidateResumeResponse | null, void>({
      query: () => '/candidate/resume',
      providesTags: ['Resumes'],
    }),

    saveResume: builder.mutation<CandidateResumeResponse, UpdateCandidateResumeRequest>({
      query: (body) => ({ url: '/candidate/resume', method: 'PUT', body }),
      invalidatesTags: ['Resumes'],
    }),

    getFavorites: builder.query<string[], void>({
      query: () => '/candidate/favorites',
      providesTags: ['Favorites'],
    }),

    setFavorite: builder.mutation<string[], { id: string; saved: boolean }>({
      query: ({ id, saved }) => ({
        url: `/candidate/favorites/${id}`,
        method: 'PUT',
        body: { saved },
      }),
      invalidatesTags: ['Favorites'],
    }),

    getMyApplications: builder.query<Application[], void>({
      query: () => '/candidate/applications',
      providesTags: ['Applications'],
    }),

    apply: builder.mutation<Application, ApplyRequest>({
      query: ({ vacancyId, ...body }) => ({
        url: `/candidate/applications/${vacancyId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Applications', 'Vacancies'],
    }),

    getQueue: builder.query<Application[], string>({
      query: (id) => `/recruiter/${id}/applications`,
      providesTags: (_, __, id) => [{ type: 'Applications', id }],
      keepUnusedDataFor: 10,
    }),

    decide: builder.mutation<Application, Decision>({
      query: ({ id, vacancyId, status }) => ({
        url: `/recruiter/${vacancyId}/applications/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      async onQueryStarted({ vacancyId, id }, { dispatch, queryFulfilled }) {
        const response = await queryFulfilled.catch(() => undefined);

        if (!response) return;

        dispatch(
          applicationsApi.util.updateQueryData('getQueue', vacancyId, (items) => {
            const index = items.findIndex((item) => item.id === id);

            if (index !== -1) items[index] = response.data;
          }),
        );
      },
    }),

    getProgress: builder.query<{ count: number; job: Progress | null; version: number }, string>({
      query: (id) => `/recruiter/${id}/progress`,
      providesTags: (_, __, id) => [{ type: 'Progress', id }],
    }),

    getRanking: builder.query<Ranking, { id: string; version: number }>({
      query: ({ id }) => `/recruiter/${id}/ranking`,
      keepUnusedDataFor: 0,
    }),

    evaluate: builder.mutation<Progress, EvaluationRequest>({
      query: ({ vacancyId, ...body }) => ({
        url: `/recruiter/${vacancyId}/evaluate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_, __, request) => [{ type: 'Progress', id: request.vacancyId }],
    }),
  }),
});

export const {
  useGetResumeQuery,
  useSaveResumeMutation,
  useGetFavoritesQuery,
  useSetFavoriteMutation,
  useGetMyApplicationsQuery,
  useApplyMutation,
  useGetQueueQuery,
  useDecideMutation,
  useGetProgressQuery,
  useGetRankingQuery,
  useEvaluateMutation,
} = applicationsApi;

export const useGetProgressQueryState = applicationsApi.endpoints.getProgress.useQueryState;

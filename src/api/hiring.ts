import { baseApi } from './serviceApi/baseApiConfiguration';
import {
  CandidateResumeResponseSchema,
  type CandidateResumeResponse,
  type UpdateCandidateResumeRequest,
} from '@/types/candidateResume';
import {
  userApplicationsResponse,
  type Application,
  type ChangeStatusRequest,
} from '@/types/applications';
import { applicationScoreSchema, type ApplicationScore } from '@/types/scoring';
import type { CreateVacancyRequest } from '@/types/vacancies';
const hiring = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    resume: builder.query<CandidateResumeResponse | null, void>({
      query: () => '/resumes/my',
      transformResponse: (value: unknown) => CandidateResumeResponseSchema.nullable().parse(value),
      providesTags: ['Resumes'],
    }),
    saveResume: builder.mutation<CandidateResumeResponse, UpdateCandidateResumeRequest>({
      query: (body) => ({ url: '/resumes/my', method: 'PUT', body }),
      invalidatesTags: ['Resumes'],
    }),
    applications: builder.query<Application[], string>({
      query: (id) => (id === 'my' ? '/applications/my' : '/vacancies/' + id + '/applications'),
      transformResponse: (value: unknown) => userApplicationsResponse.parse(value),
      providesTags: ['Applications'],
    }),
    apply: builder.mutation<Application, { id: string; coverLetter: string; answers: string[] }>({
      query: ({ id, coverLetter, answers }) => ({
        url: '/vacancies/' + id + '/apply',
        method: 'POST',
        body: { coverLetter, answers },
      }),
      invalidatesTags: ['Applications'],
    }),
    publish: builder.mutation<unknown, CreateVacancyRequest>({
      query: (body) => ({ url: '/vacancies', method: 'POST', body }),
      invalidatesTags: ['Vacancies'],
    }),
    archive: builder.mutation<unknown, string>({
      query: (id) => ({ url: '/vacancies/' + id, method: 'DELETE' }),
      invalidatesTags: ['Vacancies'],
    }),
    changeStatus: builder.mutation<Application, ChangeStatusRequest & { id: number }>({
      query: ({ id, status }) => ({
        url: '/applications/' + id + '/status',
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Applications'],
    }),
    scores: builder.query<ApplicationScore[], string>({
      query: (id) => '/vacancies/' + id + '/scores',
      transformResponse: (value: unknown) => applicationScoreSchema.array().parse(value),
      providesTags: ['Applications'],
    }),
    rank: builder.mutation<unknown, { id: string; weights: number[] }>({
      query: ({ id, weights }) => ({
        url: '/vacancies/' + id + '/score-all',
        method: 'POST',
        body: { weights },
      }),
      invalidatesTags: ['Applications'],
    }),
  }),
});
export const {
  useResumeQuery,
  useSaveResumeMutation,
  useApplicationsQuery,
  useApplyMutation,
  usePublishMutation,
  useArchiveMutation,
  useChangeStatusMutation,
  useScoresQuery,
  useRankMutation,
} = hiring;

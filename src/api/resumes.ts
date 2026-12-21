import { baseApi } from './serviceApi/baseApiConfiguration';
import {
  CandidateResumeResponseSchema,
  type CandidateResumeResponse,
  type UpdateCandidateResumeRequest,
} from '@/types/candidateResume';

const resumesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    resume: builder.query<CandidateResumeResponse | null, void>({
      query: () => '/resumes/my',
      transformResponse: (value: unknown) => CandidateResumeResponseSchema.nullable().parse(value),
      providesTags: ['Resumes'],
    }),
    saveResume: builder.mutation<CandidateResumeResponse, UpdateCandidateResumeRequest>({
      query: (body) => ({ url: '/resumes/my', method: 'PUT', body }),
      transformResponse: (value: unknown) => CandidateResumeResponseSchema.parse(value),
      invalidatesTags: ['Resumes'],
    }),
  }),
});

export const { useResumeQuery, useSaveResumeMutation } = resumesApi;

import z from 'zod';
import { baseApi } from './serviceApi/baseApiConfiguration';

const questionSet = z.object({
  questions: z.array(z.string()),
  technicalQuestions: z.array(z.string()),
});
export type QuestionSet = z.infer<typeof questionSet>;
export const { useQuestionsQuery } = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    questions: builder.query<QuestionSet, string>({
      query: (id) => `/vacancies/${id}/questions`,
      transformResponse: (value: unknown) => questionSet.parse(value),
      providesTags: ['Vacancies'],
    }),
  }),
});

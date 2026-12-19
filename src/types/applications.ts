import z from 'zod';
import { CandidateResumeResponseSchema } from './candidateResume.ts';

export const questions = [
  'Какую задачу вы решали в последнем проекте и за что отвечали лично?',
  'Какие технологии из вакансии вы применяли на практике? Приведите пример.',
  'Как вы проверили результат своей работы?',
];
const answers = z.array(z.string().trim()).length(questions.length);
export const applyApplicationRequest = z.object({
  answers,
  technicalAnswers: z.array(z.string()).optional(),
  coverLetter: z.string(),
});

export const applicationSchema = z.object({
  id: z.number(),
  vacancyId: z.number(),
  technicalAnswers: z.array(z.string()).optional(),
  questions: z.array(z.string()).optional(),
  technicalQuestions: z.array(z.string()).optional(),
  answers,
  candidateId: z.number(),
  resumeSnapshot: CandidateResumeResponseSchema.omit({
    id: true,
    userId: true,
    updatedAt: true,
  }).passthrough(),
  coverLetter: z.string().nullable().optional(),
  status: z.enum([
    'pending',
    'new',
    'reviewing',
    'screening',
    'interview',
    'scored',
    'offer',
    'accepted',
    'rejected',
  ]),
  createdAt: z.string(),
  updatedAt: z.string(),
  vacancyTitle: z.string(),
  candidateName: z.string(),
  candidateEmail: z.string(),
});

export const changeStatusRequest = applicationSchema.pick({ status: true });

export const applicationsResponseSchema = applicationSchema.array();

export type ApplyApplicationRequest = z.infer<typeof applyApplicationRequest>;
export type ChangeStatusRequest = z.infer<typeof changeStatusRequest>;
export type Application = z.infer<typeof applicationSchema>;

export interface CandidateFilters {
  search: string;
  status: string;
  shortlistOnly: boolean;
}

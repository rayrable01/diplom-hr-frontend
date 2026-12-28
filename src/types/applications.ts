import z from 'zod';
import { CandidateResumeResponseSchema } from './candidateResume';

export const stages = {
  pending: 'Новый',
  reviewing: 'На рассмотрении',
  deferred: 'Отложен',
  interview: 'Приглашён на интервью',
  offer: 'Оффер',
  accepted: 'Принят',
  rejected: 'Отказ',
} as const;

export type Stage = keyof typeof stages;

export const applyApplicationRequest = z.object({
  coverLetter: z.string(),
  answers: z.array(z.string()),
});

export const changeStatusRequest = z.object({
  status: z.enum([
    'pending',
    'reviewing',
    'deferred',
    'interview',
    'offer',
    'accepted',
    'rejected',
  ]),
});

export const applicationSchema = z.object({
  id: z.number(),
  vacancyId: z.string(),
  candidateId: z.number(),
  candidateName: z.string(),
  candidateEmail: z.string(),
  vacancyTitle: z.string(),
  resumeSnapshot: CandidateResumeResponseSchema,
  questions: z.array(z.string()),
  coverLetter: z.string(),
  answers: z.array(z.string()),
  status: z.enum([
    'pending',
    'reviewing',
    'deferred',
    'interview',
    'offer',
    'accepted',
    'rejected',
  ]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Application = z.infer<typeof applicationSchema>;
export type ApplyRequest = z.infer<typeof applyApplicationRequest> & { vacancyId: string };
export type Decision = { id: number; vacancyId: string; status: Stage };

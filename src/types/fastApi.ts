import z from 'zod';
import { vacancySchema } from './vacancies';
import { applicationSchema } from './applications';

export const apiVacancySchema = vacancySchema
  .omit({ company: true, requiredExperienceInYears: true })
  .extend({
    company: z.string().nullish(),
    id: z.number(),
    creatorId: z.number().nullable(),
    requiredExperienceYears: z.number(),
  })
  .transform((value) => ({
    ...value,
    id: String(value.id),
    creatorId: value.creatorId === null ? '' : String(value.creatorId),
    requiredExperienceInYears: value.requiredExperienceYears,
    company: value.company ?? 'Компания не указана',
    status: ['open', 'active'].includes(value.status.toLowerCase())
      ? 'ACTIVE'
      : value.status.toUpperCase(),
  }));

export const apiApplicationSchema = applicationSchema
  .omit({ answers: true })
  .extend({
    answers: z.array(z.string()).default([]),
    vacancyTitle: z.string().nullish(),
    candidateName: z.string().nullish(),
    candidateEmail: z.string().nullish(),
    resumeSnapshot: applicationSchema.shape.resumeSnapshot.extend({
      questions: z.array(z.string()).optional(),
      technicalQuestions: z.array(z.string()).optional(),
      fullName: z.string(),
      email: z.string(),
    }),
  })
  .transform((value) => ({
    ...value,
    questions: value.resumeSnapshot.questions,
    technicalQuestions: value.resumeSnapshot.technicalQuestions,
    vacancyTitle: value.vacancyTitle ?? `Вакансия №${value.vacancyId}`,
    candidateName: value.candidateName ?? value.resumeSnapshot.fullName,
    candidateEmail: value.candidateEmail ?? value.resumeSnapshot.email,
  }));

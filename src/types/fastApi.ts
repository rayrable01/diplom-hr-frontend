import z from 'zod';
import { vacancySchema } from './vacancies';
import { applicationSchema } from './applications';

export const apiVacancySchema = vacancySchema
  .omit({ company: true, requiredExperienceInYears: true })
  .extend({
    id: z.number(),
    creatorId: z.number().nullable(),
    requiredExperienceYears: z.number(),
  })
  .transform((value) => ({
    ...value,
    id: String(value.id),
    creatorId: value.creatorId === null ? '' : String(value.creatorId),
    requiredExperienceInYears: value.requiredExperienceYears,
    company: 'Компания не указана',
    status: ['open', 'active'].includes(value.status.toLowerCase())
      ? 'ACTIVE'
      : value.status.toUpperCase(),
  }));

export const apiApplicationSchema = applicationSchema
  .omit({ answers: true })
  .extend({
    vacancyTitle: z.string().nullish(),
    candidateName: z.string().nullish(),
    candidateEmail: z.string().nullish(),
    resumeSnapshot: applicationSchema.shape.resumeSnapshot.extend({
      fullName: z.string(),
      email: z.string(),
    }),
  })
  .transform((value) => ({
    ...value,
    answers: [],
    vacancyTitle: value.vacancyTitle ?? `Вакансия №${value.vacancyId}`,
    candidateName: value.candidateName ?? value.resumeSnapshot.fullName,
    candidateEmail: value.candidateEmail ?? value.resumeSnapshot.email,
  }));

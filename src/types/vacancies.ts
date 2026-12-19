import z from 'zod';

export const vacancySchema = z.object({
  id: z.string(),
  creatorId: z.string(),
  title: z.string(),
  company: z.string(),
  description: z.string(),
  requiredExperienceInYears: z.number(),
  requiredSkills: z.array(z.string()),
  salaryMin: z.number().nullable(),
  salaryMax: z.number().nullable(),
  status: z.string(),
  createdAt: z.string(),
  applicationsCount: z.number().int().nonnegative().optional(),
});

export const vacancyResponseSchema = z.array(vacancySchema);

export const createVacancyRequestSchema = z.object({
  title: z.string(),
  description: z.string(),
  company: z.string(),
  requiredExperienceYears: z.number(),
  requiredSkills: z.array(z.string()),
  salaryMin: z.number(),
  salaryMax: z.number(),
  status: z.string(),
});

export type Vacancy = z.infer<typeof vacancySchema>;
export type VacancyResponse = z.infer<typeof vacancyResponseSchema>;

export type CreateVacancyRequest = z.infer<typeof createVacancyRequestSchema>;

export interface VacancyParams {
  search?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

import z from 'zod';

export const createVacancyRequestSchema = z
  .object({
    title: z.string().trim().min(1),
    company: z.string().trim().min(1),
    description: z.string().trim().min(1),
    city: z.string().trim().min(1),
    format: z.enum(['Офис', 'Гибрид', 'Удалённо']),
    requiredExperienceInYears: z.number().min(0).max(100),
    requiredSkills: z.array(z.string().trim().min(1)).min(1),
    salaryMin: z.number().int().nonnegative(),
    salaryMax: z.number().int().nonnegative(),
    status: z.enum(['active', 'draft', 'archived']),
    questions: z.array(z.string()),
  })
  .refine((vacancy) => !vacancy.salaryMax || vacancy.salaryMax >= vacancy.salaryMin);

export const vacancySchema = z
  .object({
    title: z.string().trim().min(1),
    company: z.string().trim().min(1),
    description: z.string().trim().min(1),
    city: z.string().trim().min(1),
    format: z.enum(['Офис', 'Гибрид', 'Удалённо']),
    requiredExperienceInYears: z.number().min(0).max(100),
    requiredSkills: z.array(z.string().trim().min(1)).min(1),
    salaryMin: z.number().int().nonnegative(),
    salaryMax: z.number().int().nonnegative(),
    status: z.enum(['active', 'draft', 'archived']),
    questions: z.array(z.string()),

    id: z.string(),
    creatorId: z.string(),
    createdAt: z.string(),
    applicationsCount: z.number().optional(),
  })
  .refine((vacancy) => !vacancy.salaryMax || vacancy.salaryMax >= vacancy.salaryMin);

export const vacancyResponseSchema = z.array(vacancySchema);

export type Vacancy = z.infer<typeof vacancySchema>;
export type VacancyResponse = Vacancy[];
export type CreateVacancyRequest = z.infer<typeof createVacancyRequestSchema>;

export interface VacancyFilters {
  search: string;
  city: string;
  format: string;
  experience: string;
  salary: string;
  sort: string;
  tab: string;
}

import z from 'zod';

export const criteria = ['Опыт', 'Технические навыки', 'Заполнение анкеты'];
export const defaultWeights = [40, 45, 15];
export const weightsSchema = z
  .array(z.number().int().min(0).max(100))
  .length(criteria.length)
  .refine((values) => values.reduce((sum, value) => sum + value, 0) === 100);
export const applicationScoreSchema = z.object({
  id: z.number(),
  applicationId: z.number(),
  points: z.array(z.number().min(0).max(10)).length(criteria.length).optional(),
  weights: weightsSchema.optional(),
  score: z.number().min(0).max(100),
  verdict: z.string(),
  confidence: z.number(),
  xaiPositiveFactors: z.array(z.string()),
  xaiNegativeFactors: z.array(z.string()),
  skillsMatch: z.object({
    method: z.string().optional(),
    requirementsScore: z.number().nullish(),
    matched: z.array(z.string()),
    missing: z.array(z.string()),
  }),
  calculatedAt: z.string(),
});

export const allApplicationsScoreResponseSchema = z.object({
  processedCount: z.number(),
  scoredApplications: z.array(applicationScoreSchema),
  message: z.string(),
});

export type ApplicationScore = z.infer<typeof applicationScoreSchema>;
export type AllApplicationsScoreResponse = z.infer<typeof allApplicationsScoreResponseSchema>;

export const SHORTLIST_THRESHOLD = 75;
export interface RankRequest {
  id: string;
  weights: z.infer<typeof weightsSchema>;
}

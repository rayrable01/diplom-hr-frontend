import z from 'zod';

export const criteria = {
  Y: 'Стаж',
  H: 'Технические навыки',
  P: 'Сопроводительное письмо',
  E: 'Содержание опыта',
  Q: 'Ответы на вопросы',
};

export type Criterion = keyof typeof criteria;

export const codes = Object.keys(criteria) as Criterion[];

export const weightsSchema = z
  .record(z.enum(codes), z.number().int().min(0).max(100))
  .refine((weights) => codes.reduce((sum, key) => sum + weights[key], 0) === 100);

export const conditionsSchema = z.object({
  weights: weightsSchema,
  months: z.number().int().positive().max(1200),
  technology: z.string(),
});

export const evaluationRequestSchema = z.object({
  weights: weightsSchema,
  months: z.number().int().positive().max(1200),
  technology: z.string(),
  applicationId: z.number().int().positive().optional(),
});

export type Conditions = z.infer<typeof conditionsSchema>;
export type EvaluationRequest = z.infer<typeof evaluationRequestSchema> & { vacancyId: string };

export interface ScorePart {
  code: Criterion;
  points: number;
  contribution: number;
  reason: string;
}

export interface Evaluation {
  score: number;
  parts: ScorePart[];
  conditions: Conditions;
  version: number;
  rank?: number;
  previousRank?: number;
  previousScore?: number;
}

export interface Results {
  batch?: Evaluation;
  individual?: Evaluation;
}

export interface Progress {
  version: number;
  processed: number;
  total: number;
  errors: number;
  state: 'running' | 'complete' | 'failed';
  elapsed: number;
  applicationId?: number;
}

export interface Ranking {
  results: Record<number, Results>;
  version: number;
  conditions?: Conditions;
  previous?: Conditions;
}

export interface QueueFilter {
  search: string;
  stage: string;
  mode: string;
  order: string;
  months: string;
}

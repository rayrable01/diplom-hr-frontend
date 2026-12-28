import z from 'zod';

export const CandidateResumeResponseSchema = z.object({
  title: z.string().trim().min(1),
  experienceYears: z.number().min(0).max(100),
  expectedSalary: z.number().nullable().optional(),
  skills: z.array(z.string()),
  education: z.string().nullable().optional(),
  about: z.string().nullable().optional(),
  id: z.number(),
  userId: z.number(),
  updatedAt: z.string(),
});

export const UpdateCandidateResumeRequestSchema = z.object({
  title: z.string().trim().min(1),
  experienceYears: z.number().min(0).max(100),
  expectedSalary: z.number().nullable(),
  skills: z.array(z.string()),
  education: z.string(),
  about: z.string(),
});

export type CandidateResumeResponse = z.infer<typeof CandidateResumeResponseSchema>;
export type UpdateCandidateResumeRequest = z.infer<typeof UpdateCandidateResumeRequestSchema>;

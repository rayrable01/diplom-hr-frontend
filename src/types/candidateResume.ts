import z from 'zod';

export type CandidateStatus = import('./applications').Application['status'];

export const CandidateResumeResponseSchema = z.object({
  title: z.string(),
  experienceYears: z.number(),
  expectedSalary: z.number().nullable().optional(),
  skills: z.array(z.string()),
  education: z.string().nullable().optional(),
  about: z.string().nullable().optional(),
  id: z.number(),
  userId: z.number(),
  updatedAt: z.string(),
});

export const UpdateCandidateResumeRequestSchema = z.object({
  title: z.string(),
  experienceYears: z.number(),
  expectedSalary: z.number().nullable(),
  skills: z.array(z.string()),
  education: z.string(),
  about: z.string(),
});

export type CandidateResumeResponse = z.infer<typeof CandidateResumeResponseSchema>;
export type UpdateCandidateResumeRequest = z.infer<typeof UpdateCandidateResumeRequestSchema>;

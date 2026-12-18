import z from 'zod';

export const applyApplicationRequest = z.object({
  coverLetter: z.string(),
});

export const applicationSchema = z.object({
  id: z.number(),
  vacancyId: z.number(),
  candidateId: z.number(),
  resumeSnapshot: z.record(z.string(), z.unknown()),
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

export const userApplicationsResponse = z.array(applicationSchema);
export const hrApplicationsResponse = z.array(applicationSchema);

export type userApplicationsResponse = z.infer<typeof applicationSchema>;
export type hrApplicationsResponse = z.infer<typeof applicationSchema>;

export type ChangeStatusRequest = z.infer<typeof changeStatusRequest>;

export type Application = z.infer<typeof applicationSchema>;

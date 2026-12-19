import { Router } from 'express';
import { requireRole } from '../requireRole.ts';
import { UpdateCandidateResumeRequestSchema } from '../../src/types/candidateResume.ts';
import { resumes } from '../data/resumes.ts';

const resumesRouter = Router();
resumesRouter.get('/resumes/my', requireRole('candidate'), (_req, res) =>
  res.json(resumes.get(res.locals.user.id) ?? null),
);
resumesRouter.put('/resumes/my', requireRole('candidate'), (req, res) => {
  const id = res.locals.user.id;
  const data = UpdateCandidateResumeRequestSchema.safeParse(req.body).data;
  if (!data || !data.title.trim() || data.experienceYears < 0) return res.sendStatus(422);
  const resume = { ...data, id, userId: id, updatedAt: new Date().toISOString() };
  resumes.set(id, resume);
  res.json(resume);
});
export default resumesRouter;

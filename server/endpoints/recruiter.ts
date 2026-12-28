import { Router } from 'express';
import { currentUser } from '../session';
import { applications, vacancies } from '../data';
import { changeStatusRequest } from '../../src/types/applications';
import { evaluationRequestSchema } from '../../src/types/scoring';
import { latestJob, rankingFor, startJob } from '../jobs';

export const recruiterRouter = Router();

const queue = (id: string) => applications.filter((application) => application.vacancyId === id);

recruiterRouter.use('/recruiter/:id', (req, res, next) => {
  const user = currentUser(req);

  if (!user) return res.sendStatus(401);

  if (
    user.role !== 'hr' ||
    !vacancies.some(
      (vacancy) => vacancy.id === req.params.id && vacancy.creatorId === String(user.id),
    )
  )
    return res.sendStatus(403);

  next();
});

recruiterRouter.get('/recruiter/:id/applications', (req, res) => res.json(queue(req.params.id)));

recruiterRouter.patch('/recruiter/:id/applications/:applicationId', (req, res) => {
  const item = applications.find(
    (application) =>
      application.id === Number(req.params.applicationId) &&
      application.vacancyId === req.params.id,
  );

  if (!item) return res.sendStatus(404);

  const parsed = changeStatusRequest.safeParse(req.body);

  if (!parsed.success) return res.sendStatus(400);

  item.status = parsed.data.status;
  item.updatedAt = new Date().toISOString();
  res.json(item);
});

recruiterRouter.get('/recruiter/:id/progress', (req, res) => {
  const { id } = req.params;

  res.json({
    job: latestJob(id) ?? null,
    count: queue(id).length,
    version: rankingFor(id)?.version ?? 0,
  });
});

recruiterRouter.get('/recruiter/:id/ranking', (req, res) =>
  res.json(rankingFor(req.params.id) ?? { version: 0, results: {} }),
);

recruiterRouter.post('/recruiter/:id/evaluate', (req, res) => {
  const { id } = req.params;
  const parsed = evaluationRequestSchema.safeParse(req.body);
  const skills = vacancies.find((vacancy) => vacancy.id === id)!.requiredSkills;

  if (!parsed.success || !skills.includes(parsed.data.technology)) return res.sendStatus(400);

  const result = startJob(applications, skills, { ...parsed.data, vacancyId: id });

  if (result.error) return res.sendStatus(result.error);

  res.status(202).json(result.job);
});

import { Router } from 'express';
import { currentUser } from '../session';
import { applications, favorites, resumes, vacancies } from '../data';
import { UpdateCandidateResumeRequestSchema } from '../../src/types/candidateResume';
import { applyApplicationRequest, type Application } from '../../src/types/applications';

export const candidateRouter = Router();

candidateRouter.use('/candidate', (req, res, next) => {
  const user = currentUser(req);

  if (!user) return res.sendStatus(401);
  if (user.role !== 'candidate') return res.sendStatus(403);

  res.locals.user = user;
  next();
});

candidateRouter.get('/candidate/resume', (_, res) =>
  res.json(resumes.get(res.locals.user.id) ?? null),
);

candidateRouter.put('/candidate/resume', (req, res) => {
  const { id } = res.locals.user;
  const parsed = UpdateCandidateResumeRequestSchema.safeParse(req.body);

  if (!parsed.success) return res.sendStatus(400);

  const resume = { ...parsed.data, id, userId: id, updatedAt: new Date().toISOString() };

  resumes.set(id, resume);
  res.json(resume);
});

candidateRouter.get('/candidate/favorites', (_, res) =>
  res.json(favorites.get(res.locals.user.id) ?? []),
);

candidateRouter.put('/candidate/favorites/:id', (req, res) => {
  const userId = res.locals.user.id;
  const ids = new Set(favorites.get(userId));

  if (req.body.saved) ids.add(req.params.id);
  else ids.delete(req.params.id);

  favorites.set(userId, [...ids]);
  res.json([...ids]);
});

candidateRouter.get('/candidate/applications', (_, res) =>
  res.json(
    applications.filter((application) => application.candidateId === res.locals.user.id).reverse(),
  ),
);

candidateRouter.post('/candidate/applications/:id', (req, res) => {
  const user = res.locals.user;
  const vacancy = vacancies.find(
    (vacancy) => vacancy.id === req.params.id && vacancy.status === 'active',
  );
  const resume = resumes.get(user.id);

  if (!vacancy || !resume) return res.sendStatus(404);

  if (
    applications.some(
      (application) => application.vacancyId === vacancy.id && application.candidateId === user.id,
    )
  )
    return res.sendStatus(409);

  const parsed = applyApplicationRequest.safeParse(req.body);

  if (!parsed.success || parsed.data.answers.length !== vacancy.questions.length)
    return res.sendStatus(400);

  const createdAt = new Date().toISOString();

  const item: Application = {
    ...parsed.data,
    id: applications.length + 1,
    createdAt,
    updatedAt: createdAt,
    candidateId: user.id,
    candidateEmail: user.email,
    candidateName: user.fullName,
    vacancyId: vacancy.id,
    vacancyTitle: vacancy.title,
    resumeSnapshot: resume,
    questions: vacancy.questions,
    status: 'pending',
  };

  applications.push(item);
  res.status(201).json(item);
});

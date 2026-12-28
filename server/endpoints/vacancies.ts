import { Router } from 'express';
import { applications, vacancies } from '../data';
import { currentUser } from '../session';
import { createVacancyRequestSchema } from '../../src/types/vacancies';

export const vacanciesRouter = Router();

vacanciesRouter.get('/vacancies', (req, res) => {
  const user = currentUser(req);

  const mine = req.query.scope === 'mine';

  if (mine && !user) return res.sendStatus(401);
  if (mine && user?.role !== 'hr') return res.sendStatus(403);

  const counts = new Map<string, number>();

  if (mine)
    for (const application of applications)
      counts.set(application.vacancyId, (counts.get(application.vacancyId) ?? 0) + 1);

  res.json(
    vacancies
      .filter((vacancy) =>
        mine ? vacancy.creatorId === String(user?.id) : vacancy.status === 'active',
      )
      .map((vacancy) =>
        mine ? { ...vacancy, applicationsCount: counts.get(vacancy.id) ?? 0 } : vacancy,
      ),
  );
});

vacanciesRouter.post('/vacancies', (req, res) => {
  const user = currentUser(req);

  if (!user) return res.sendStatus(401);
  if (user.role !== 'hr') return res.sendStatus(403);

  const data = createVacancyRequestSchema.safeParse(req.body);

  if (!data.success) return res.sendStatus(400);

  const vacancy = {
    ...data.data,
    id: String(vacancies.length + 1),
    creatorId: String(user.id),
    createdAt: new Date().toISOString(),
  };

  vacancies.unshift(vacancy);
  res.status(201).json(vacancy);
});

vacanciesRouter.patch('/vacancies/:id', (req, res) => {
  const user = currentUser(req);

  if (!user) return res.sendStatus(401);

  const vacancy = vacancies.find(
    (vacancy) => vacancy.id === req.params.id && vacancy.creatorId === String(user?.id),
  );

  if (!vacancy || user.role !== 'hr') return res.sendStatus(403);

  const data = createVacancyRequestSchema.safeParse({ ...vacancy, ...req.body });

  if (!data.success) return res.sendStatus(400);
  if (vacancy.status !== 'draft' && data.data.status === 'draft') return res.sendStatus(409);

  res.json(Object.assign(vacancy, data.data));
});

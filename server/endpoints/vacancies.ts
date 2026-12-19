import { Router } from 'express';
import { current } from '../session.ts';
import { countApplicationsByVacancy } from '../data/applications.ts';
import { requireRole } from '../requireRole.ts';
import { createVacancyRequestSchema } from '../../src/types/vacancies.ts';
import { vacanciesMock, findOwnedVacancy } from '../data/vacancies.ts';

const vacanciesRouter = Router();

vacanciesRouter.get('/vacancies', (req, res) => {
  const user = current(req);
  const visible = vacanciesMock.filter(
    (v) => v.status === 'ACTIVE' || (user?.role === 'hr' && v.creatorId === String(user.id)),
  );
  if (user?.role !== 'hr') return res.json(visible);

  const counts = countApplicationsByVacancy();
  res.json(
    visible.map((vacancy) =>
      vacancy.creatorId === String(user.id)
        ? { ...vacancy, applicationsCount: counts.get(vacancy.id) ?? 0 }
        : vacancy,
    ),
  );
});

vacanciesRouter.post('/vacancies', requireRole('hr'), (req, res) => {
  const data = createVacancyRequestSchema.safeParse(req.body).data;
  if (!data || !data.title.trim() || !data.company.trim() || data.salaryMax < data.salaryMin)
    return res.sendStatus(422);
  const { requiredExperienceYears, ...fields } = data;
  const vacancy = {
    ...fields,
    id: String(vacanciesMock.length + 1),
    creatorId: String(res.locals.user.id),
    requiredExperienceInYears: requiredExperienceYears,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
  vacanciesMock.unshift(vacancy);
  res.status(201).json(vacancy);
});

vacanciesRouter.delete('/vacancies/:id', requireRole('hr'), (req, res) => {
  const vacancy = findOwnedVacancy(req.params.id, res.locals.user.id);
  if (!vacancy) return res.sendStatus(404);
  vacancy.status = 'ARCHIVED';
  res.json(vacancy);
});

export default vacanciesRouter;

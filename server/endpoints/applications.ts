import { Router } from 'express';
import { requireRole } from '../requireRole.ts';
import {
  changeStatusRequest,
  applyApplicationRequest,
  type Application,
} from '../../src/types/applications.ts';
import { applications, getVacancyApplications } from '../data/applications.ts';
import { resumes } from '../data/resumes.ts';
import { vacanciesMock, findOwnedVacancy } from '../data/vacancies.ts';

const applicationsRouter = Router();
applicationsRouter.get('/applications/my', requireRole('candidate'), (_req, res) =>
  res.json(applications.filter((a) => a.candidateId === res.locals.user.id)),
);
applicationsRouter.post('/vacancies/:id/apply', requireRole('candidate'), (req, res) => {
  const user = res.locals.user;
  const vacancy = vacanciesMock.find((v) => v.id === req.params.id && v.status === 'ACTIVE');
  const resume = resumes.get(user.id);
  const data = applyApplicationRequest.safeParse(req.body).data;
  if (!vacancy || !resume || !data) return res.sendStatus(400);
  const vacancyId = Number(vacancy.id);
  if (applications.some((a) => a.candidateId === user.id && a.vacancyId === vacancyId))
    return res.sendStatus(409);
  const application: Application = {
    id: applications.length + 1,
    candidateId: user.id,
    candidateEmail: user.email,
    candidateName: user.fullName,
    vacancyId,
    vacancyTitle: vacancy.title,
    resumeSnapshot: { ...resume },
    answers: data.answers,
    coverLetter: data.coverLetter,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  applications.unshift(application);
  res.status(201).json(application);
});
applicationsRouter.get('/vacancies/:id/applications', requireRole('hr'), (req, res) => {
  if (!findOwnedVacancy(req.params.id, res.locals.user.id)) return res.sendStatus(404);
  res.json(getVacancyApplications(req.params.id));
});
applicationsRouter.patch('/applications/:id/status', requireRole('hr'), (req, res) => {
  const data = changeStatusRequest.safeParse(req.body).data;
  const item = applications.find(
    (a) =>
      a.id === Number(req.params.id) && findOwnedVacancy(String(a.vacancyId), res.locals.user.id),
  );
  if (!item || !data) return res.sendStatus(400);
  item.status = data.status;
  item.updatedAt = new Date().toISOString();
  res.json(item);
});
export default applicationsRouter;

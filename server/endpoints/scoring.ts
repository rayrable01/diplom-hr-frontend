import { Router } from 'express';
import { requireRole } from '../requireRole.ts';
import { defaultWeights, weightsSchema } from '../../src/types/scoring.ts';
import { getVacancyScores, scoreApplications } from '../data/scores.ts';
import { findOwnedVacancy } from '../data/vacancies.ts';

const scoringRouter = Router();
scoringRouter.get('/vacancies/:id/scores', requireRole('hr'), (req, res) => {
  if (!findOwnedVacancy(req.params.id, res.locals.user.id)) return res.sendStatus(404);
  res.json(getVacancyScores(req.params.id));
});
scoringRouter.post('/vacancies/:id/score-all', requireRole('hr'), (req, res) => {
  const vacancy = findOwnedVacancy(req.params.id, res.locals.user.id);
  if (!vacancy) return res.sendStatus(404);
  const weights = weightsSchema.safeParse(req.body?.weights ?? defaultWeights).data;
  if (!weights) return res.sendStatus(422);
  const scoredApplications = scoreApplications(vacancy, weights);
  res.json({ scoredApplications, processedCount: scoredApplications.length, message: 'OK' });
});
export default scoringRouter;

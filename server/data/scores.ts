import { defaultWeights, type ApplicationScore } from '../../src/types/scoring.ts';
import type { Vacancy } from '../../src/types/vacancies.ts';
import { calculateScore } from '../scoring.ts';
import { getVacancyApplications } from './applications.ts';
import { vacanciesMock } from './vacancies.ts';

const scores = new Map<number, ApplicationScore>();

export const getVacancyScores = (id: string) =>
  getVacancyApplications(id).flatMap(({ id }) => scores.get(id) ?? []);

export const scoreApplications = (vacancy: Vacancy, weights: number[]) =>
  getVacancyApplications(vacancy.id).map((application) => {
    const score = calculateScore(application, vacancy, weights);
    scores.set(application.id, score);
    if (application.status === 'pending') application.status = 'scored';
    return score;
  });

scoreApplications(vacanciesMock[0], defaultWeights);

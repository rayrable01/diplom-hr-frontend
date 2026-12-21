import { describe, it, expect } from 'vitest';
import { getVacancyScores } from '../../server/data/scores';
import { getHiringMetrics, getScoreDistribution } from './analytics';

describe('Аналитика по вакансии', () => {
  it('не делит на ноль при отсутствии оценок', () => {
    expect(getHiringMetrics([], [])).toEqual({
      applications: 0,
      evaluated: 0,
      shortlisted: 0,
      average: '—',
    });
  });
  it('учитывает пограничные оценки ровно один раз, включая 10 из 10', () => {
    const [example] = getVacancyScores('1');
    const scores = [0, 20, 40, 60, 74, 75, 80, 100].map((score) => ({ ...example, score }));
    expect(getScoreDistribution(scores).map((group) => group.count)).toEqual([1, 1, 1, 3, 2]);
    expect(getHiringMetrics([], scores).shortlisted).toBe(3);
  });
});

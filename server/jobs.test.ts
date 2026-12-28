import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { applications, vacancies } from './data';
import { startJob, rankingFor, latestJob } from './jobs';

const request = {
  vacancyId: '1',
  technology: 'React',
  months: 36,
  weights: { Y: 40, H: 45, P: 15, E: 0, Q: 0 },
};
const skills = vacancies[0].requiredSkills;
describe('Задания оценки вакансии', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('сохраняет границы задания и публикует только полный рейтинг', () => {
    const items = [...applications];
    expect(latestJob('1')).toBeUndefined();
    expect(startJob(items, skills, request).job?.total).toBe(1000);
    vi.advanceTimersByTime(200);
    expect(latestJob('1')?.processed).toBe(50);
    expect(rankingFor('1')).toBeUndefined();
    items.push({ ...items[0], id: 2000 });
    expect(startJob(items, skills, request).error).toBe(409);
    vi.runAllTimers();
    const first = rankingFor('1')!;
    expect(Object.keys(first.results)).toHaveLength(1000);
    expect(first.results[2000]).toBeUndefined();
    expect(first.results[197].batch?.rank).toBe(47);
    expect(items[196].status).toBe('pending');
    const custom = { ...request, weights: { Y: 20, H: 60, P: 20, E: 0, Q: 0 } };
    startJob(items, skills, { ...custom, applicationId: 197 });
    vi.runAllTimers();
    const next = rankingFor('1')!;
    expect(next.results[197].individual?.score).toBeCloseTo(81.33, 2);
    expect(next.results[197].individual?.rank).toBeUndefined();
    expect(next.results[197].batch).toEqual(first.results[197].batch);
    expect(next.results[198]).toEqual(first.results[198]);
    startJob(applications, skills, custom);
    vi.runAllTimers();
    expect(rankingFor('1')?.results[197].batch).toMatchObject({ rank: 15, previousRank: 47 });
  });

  it('не оценивает отклик другой вакансии', () => {
    expect(
      startJob(applications, skills, { ...request, vacancyId: '2', applicationId: 197 }).error,
    ).toBe(404);
  });

  it('отличает ошибку вычисления от нулевого результата', () => {
    const broken = {
      ...applications[0],
      vacancyId: 'broken',
      resumeSnapshot: { ...applications[0].resumeSnapshot, experienceYears: NaN },
    };
    startJob([broken], skills, { ...request, vacancyId: broken.vacancyId });
    vi.runAllTimers();
    expect(latestJob('broken')).toMatchObject({ errors: 1, state: 'failed' });
    expect(rankingFor('broken')).toBeUndefined();
  });
});

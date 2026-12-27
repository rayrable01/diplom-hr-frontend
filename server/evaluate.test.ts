import { describe, it, expect } from 'vitest';
import { applications, vacancies } from './data';
import { assignRanks, evaluate } from './evaluate';
import { evaluationRequestSchema } from '../src/types/scoring';

const queue = applications.filter((application) => application.vacancyId === '1');
const item = queue[196];
const skills = vacancies[0].requiredSkills;
const conditions = {
  months: 36,
  technology: 'React',
  weights: { Y: 40, H: 45, P: 15, E: 0, Q: 0 },
};

describe('Приложение В. Контрольная очередь', () => {
  it('содержит 1 000 уникальных откликов и 296 со стажем от 36 месяцев', () => {
    expect(new Set(queue.map((row) => row.id)).size).toBe(1000);
    expect(queue.filter((row) => row.resumeSnapshot.experienceYears >= 3)).toHaveLength(296);
  });
  it.each([
    [40, 45, 15, 77.67, 47],
    [20, 60, 20, 81.33, 15],
    [60, 30, 10, 74, 114],
  ])('пересчитывает № 197 при весах %i/%i/%i', (Y, H, P, score, rank) => {
    const values = queue.map((row) =>
      evaluate(row, skills, { ...conditions, weights: { Y, H, P, E: 0, Q: 0 } }, 1),
    );
    const selected = values[196];
    expect(selected.rank).toBeUndefined();
    assignRanks(values);
    expect(selected.score).toBeCloseTo(score, 2);
    expect(selected.rank).toBe(rank);
  });

  it('при отсутствии письма не распределяет его вес', () => {
    expect(evaluate({ ...item, coverLetter: '' }, skills, conditions, 1).score).toBeCloseTo(
      62.67,
      2,
    );
  });

  it('сравнивает уникальные навыки целиком без учёта регистра', () => {
    const resumeSnapshot = {
      ...item.resumeSnapshot,
      skills: [' react ', 'react', 'Zustand', 'TypeScript', 'GitLab CI'],
    };
    expect(evaluate({ ...item, resumeSnapshot }, skills, conditions, 1).score).toBeCloseTo(
      68.67,
      2,
    );
  });

  it('сохраняет порядок при равенстве, не округляет перед сортировкой', () => {
    const first = evaluate(item, skills, conditions, 1);
    const second = { ...first };
    const third = { ...first, score: first.score + 0.00001 };
    assignRanks([first, second, third]);
    expect([first.rank, second.rank, third.rank]).toEqual([2, 3, 1]);
  });

  it('не принимает некорректные веса', () => {
    for (const weights of [
      { Y: 40, H: 45, P: 5, E: 0, Q: 0 },
      { Y: 100, H: 1, P: -1, E: 0, Q: 0 },
      { Y: 100, H: 0, P: 0, E: 0 },
    ]) {
      expect(evaluationRequestSchema.safeParse({ ...conditions, weights }).success).toBe(false);
    }
  });
});

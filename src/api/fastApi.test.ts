import { describe, it, expect } from 'vitest';
import { apiApplicationSchema, apiVacancySchema } from '@/types/fastApi';
import { applicationScoreSchema } from '@/types/scoring';
import { formatSalaryRange } from '@/utils/hiring';

describe('Контракты локального FastAPI', () => {
  it('нормализует статус и ID, сохраняет отсутствие зарплаты', () => {
    const vacancy = apiVacancySchema.parse({
      company: 'Линия',
      id: 3,
      creatorId: 2,
      title: 'Frontend',
      description: 'UI',
      requiredSkills: [],
      requiredExperienceYears: 2,
      status: 'open',
      salaryMin: null,
      salaryMax: null,
      createdAt: '2026-12-19',
    });
    expect(vacancy).toMatchObject({
      company: 'Линия',
      id: '3',
      creatorId: '2',
      status: 'ACTIVE',
      requiredExperienceInYears: 2,
    });
    expect(formatSalaryRange(vacancy.salaryMin, vacancy.salaryMax)).toBe('Зарплата не указана');
  });
  it('читает имя и почту из снимка без метаданных исходного резюме', () => {
    const application = apiApplicationSchema.parse({
      id: 1,
      candidateId: 2,
      vacancyId: 3,
      answers: ['Разработка', 'React', 'Тесты'],
      technicalAnswers: ['1', '2', '3', '4', '5'],
      status: 'pending',
      createdAt: '2026-12-19',
      updatedAt: '2026-12-19',
      vacancyTitle: null,
      candidateName: null,
      candidateEmail: null,
      resumeSnapshot: {
        title: 'Frontend',
        experienceYears: 2,
        skills: ['React'],
        fullName: 'Иван Иванов',
        email: 'candidate@example.com',
      },
    });
    expect(application).toMatchObject({
      candidateName: 'Иван Иванов',
      candidateEmail: 'candidate@example.com',
      answers: ['Разработка', 'React', 'Тесты'],
      technicalAnswers: ['1', '2', '3', '4', '5'],
    });
  });
  it('сохраняет дробный балл без демо-критериев', () => {
    const result = applicationScoreSchema.parse({
      id: 1,
      applicationId: 1,
      score: 60.5,
      verdict: 'Скрининг',
      confidence: 0.45,
      xaiPositiveFactors: [],
      xaiNegativeFactors: [],
      skillsMatch: { matched: [], missing: [] },
      calculatedAt: '2026-12-19',
    });
    expect(result.score).toBe(60.5);
    expect(result.weights).toBeUndefined();
  });
});

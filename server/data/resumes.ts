import type { CandidateResumeResponse } from '../../src/types/candidateResume.ts';

export const resumes = new Map<number, CandidateResumeResponse>();
resumes.set(1, {
  id: 1,
  userId: 1,
  updatedAt: new Date().toISOString(),
  title: 'Frontend-разработчик',
  experienceYears: 3,
  skills: ['React', 'TypeScript', 'Git', 'JavaScript'],
  about: 'Разрабатываю интерфейсы личных кабинетов и каталоги товаров.',
  education: 'Высшее',
  expectedSalary: 160000,
});

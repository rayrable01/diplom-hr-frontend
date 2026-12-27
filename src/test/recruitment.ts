import type { Application } from '@/types/applications';
import type { Vacancy } from '@/types/vacancies';

export const vacancy: Vacancy = {
  id: '1',
  creatorId: '2',
  title: 'Разработчик',
  company: 'Демо',
  city: 'Москва',
  format: 'Офис',
  status: 'active',
  salaryMin: 0,
  salaryMax: 0,
  description: 'Интерфейсы',
  createdAt: '2026-09-01',
  requiredExperienceInYears: 3,
  requiredSkills: ['React', 'TypeScript'],
  questions: [],
};

export const application: Application = {
  id: 12,
  candidateId: 7,
  vacancyId: vacancy.id,
  candidateName: 'Анна Волкова',
  candidateEmail: 'anna@example.test',
  vacancyTitle: vacancy.title,
  createdAt: '2026-09-02',
  updatedAt: '2026-09-02',
  status: 'pending',
  resumeSnapshot: {
    id: 4,
    userId: 7,
    title: 'Разработчик интерфейсов',
    experienceYears: 2,
    skills: ['React'],
    updatedAt: '2026-09-02',
  },
  coverLetter: '',
  questions: [],
  answers: [],
};

import queue from './queue.json' with { type: 'json' };
import type { Application } from '../src/types/applications';
import type { CandidateResumeResponse } from '../src/types/candidateResume';
import type { Vacancy } from '../src/types/vacancies';

const started = '2026-09-01T09:00:00';

const profile = {
  title: 'Frontend-разработчик',
  experienceYears: 3,
  skills: ['React', 'TypeScript', 'Git', 'REST API'],
  expectedSalary: 180000,
  education: 'РТУ МИРЭА',
  about:
    'Разрабатывал интерфейсы на React и TypeScript. Внедрил виртуализацию списков в личном кабинете.',
  updatedAt: started,
};

export const resumes = new Map<number, CandidateResumeResponse>([
  [1, { ...profile, id: 1, userId: 1 }],
]);

export const favorites = new Map<number, string[]>();
const reactSkills = ['React', 'TypeScript', 'Zustand', 'Git', 'REST API'];

export const vacancies: Vacancy[] = [
  {
    id: '1',
    creatorId: '2',
    title: 'Frontend-разработчик (React)',
    company: 'Яндекс',
    description:
      'Развивать интерфейсы личного кабинета, создавать компоненты дизайн-системы и оптимизировать скорость загрузки страниц. В команде есть дизайнер, аналитик и инженеры по тестированию.',
    requiredExperienceInYears: 3,
    requiredSkills: reactSkills,
    salaryMin: 180000,
    salaryMax: 250000,
    status: 'active',
    createdAt: started,
    city: 'Москва',
    format: 'Гибрид',
    questions: [],
  },
  {
    id: '2',
    creatorId: '2',
    title: 'Junior Frontend Developer',
    company: 'Яндекс',
    description:
      'Создавать интерфейсы по макетам в Figma, писать тесты и участвовать в ревью кода вместе с наставником.',
    requiredExperienceInYears: 0,
    requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Figma'],
    salaryMin: 60000,
    salaryMax: 90000,
    status: 'active',
    createdAt: '2026-11-09T09:30:00',
    city: 'Санкт-Петербург',
    format: 'Офис',
    questions: ['Как вы проверяете адаптивность вёрстки?'],
  },
  {
    id: '3',
    creatorId: '2',
    title: 'Middle Fullstack Developer',
    company: 'Яндекс',
    description:
      'Проектировать API, создавать интерфейсы и работать с базами данных. Поддерживать сервисы на Node.js и React.',
    requiredExperienceInYears: 3,
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Docker'],
    salaryMin: 180000,
    salaryMax: 250000,
    status: 'active',
    createdAt: '2026-11-08T15:45:00',
    city: 'Москва',
    format: 'Удалённо',
    questions: ['Как вы ускорили загрузку приложения?', 'Как вы проверяли изменения?'],
  },
  {
    id: '4',
    creatorId: '2',
    title: 'Ведущий разработчик интерфейсов',
    company: 'Яндекс',
    description: 'Руководить разработкой дизайн-системы.',
    requiredExperienceInYears: 5,
    requiredSkills: reactSkills,
    salaryMin: 290000,
    salaryMax: 0,
    status: 'draft',
    createdAt: started,
    city: 'Москва',
    format: 'Гибрид',
    questions: [],
  },
];
// Учебная очередь vac_01 из candidates.csv. В фикстуре нет готовых оценок и меток качества.
export const applications: Application[] = queue.map((row) => {
  const candidateId = 10000 + row.number;

  return {
    id: row.number,
    candidateId,
    candidateName: row.name,
    candidateEmail: `candidate${row.number}@example.com`,
    vacancyId: '1',
    vacancyTitle: vacancies[0].title,
    createdAt: row.date,
    updatedAt: row.date,
    status: 'pending',
    coverLetter: row.letter,
    questions: [],
    answers: [],
    resumeSnapshot: {
      id: candidateId,
      userId: candidateId,
      title: `Резюме № ${row.number}`,
      experienceYears: row.months / 12,
      skills: row.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      expectedSalary: row.salary,
      updatedAt: row.date,
    },
  };
});

for (const [index, name] of ['Иван Иванов', 'Мария Семёнова', 'Константин Павлов'].entries()) {
  const vacancy = vacancies[2];
  const candidateId = index === 0 ? 1 : 9000 + index;

  applications.push({
    id: applications.length + 1,
    candidateId,
    candidateName: name,
    candidateEmail: index ? `developer${index}@example.com` : 'candidate@example.com',
    vacancyId: vacancy.id,
    vacancyTitle: vacancy.title,
    createdAt: vacancy.createdAt,
    updatedAt: vacancy.createdAt,
    status: index === 1 ? 'interview' : 'pending',
    coverLetter:
      index === 2 ? '' : 'Разрабатывал сервисы на React. Хочу работать над вашим продуктом.',
    questions: vacancy.questions,
    answers:
      index === 0
        ? [
            'Разделил сборку на модули и сократил загрузку с 3 до 1 секунды.',
            'Сравнил метрики до и после релиза.',
          ]
        : [],
    resumeSnapshot: {
      ...profile,
      id: candidateId,
      userId: candidateId,
      experienceYears: 3 + index,
      skills: index === 1 ? vacancy.requiredSkills : profile.skills,
      about: index === 2 ? '' : profile.about,
    },
  });
}

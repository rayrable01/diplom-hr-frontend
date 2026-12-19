import type { Application } from '../../src/types/applications.ts';
import { vacanciesMock } from './vacancies.ts';

const now = () => new Date().toISOString();
const examples = [
  {
    candidateName: 'Кирилл Лебедев',
    experienceYears: 3,
    skills: ['React', 'TypeScript', 'JavaScript', 'REST API', 'Git'],
    about: 'Спроектировал модуль поиска с фильтрами и синхронизацией URL.',
  },
  {
    candidateName: 'Дарья Соколова',
    experienceYears: 1.5,
    skills: ['JavaScript', 'TypeScript', 'React', 'Git', 'Redux Toolkit'],
    about: 'Перенесла корзину интернет-магазина на Redux Toolkit.',
  },
  {
    candidateName: 'Дмитрий Орлов',
    experienceYears: 1,
    skills: ['JavaScript', 'CSS', 'Git'],
    about: 'Сверстал адаптивный лендинг для онлайн-курса.',
  },
  {
    candidateName: 'Алина Козлова',
    experienceYears: 2,
    skills: ['React', 'JavaScript', 'Git', 'REST API'],
    about: 'Разработала интерфейс службы поддержки и интеграцию с API.',
  },
  {
    candidateName: 'Илья Смирнов',
    experienceYears: 4,
    skills: ['React', 'TypeScript', 'JavaScript', 'Git', 'REST API'],
    about: 'Создал библиотеку компонентов для трёх продуктовых команд.',
  },
  {
    candidateName: 'Анна Волкова',
    experienceYears: 4,
    skills: ['React', 'TypeScript', 'JavaScript', 'Redux Toolkit', 'REST API', 'Git'],
    about: 'Перевела личный кабинет на TypeScript и внедрила RTK Query.',
  },
  {
    candidateName: 'Максим Лебедев',
    experienceYears: 1,
    skills: ['JavaScript', 'React', 'Git'],
    about: 'Разработал каталог товаров на React.',
  },
  {
    candidateName: 'Вера Белова',
    experienceYears: 2,
    skills: ['TypeScript', 'React', 'Git', 'REST API'],
    about: 'Поддерживаю внутренний портал и библиотеку компонентов.',
  },
];
export const applications: Application[] = examples.map(({ candidateName, ...profile }, index) => ({
  id: index + 1,
  answers: [
    profile.about,
    index % 3 === 2 ? '' : 'Для разработки использовал стек ' + profile.skills.join(', '),
    [
      'Проверил фильтры интеграционными тестами.',
      'Сравнила сценарии оплаты до и после миграции.',
      '',
      'Провела проверку с операторами поддержки.',
      'Добавил регрессионные тесты.',
      'Снизила количество ошибок типизации в CI.',
      '',
      '',
    ][index],
  ],
  candidateId: 10001 + index,
  candidateName,
  candidateEmail: 'applicant' + index + '@example.com',
  vacancyId: 1,
  vacancyTitle: vacanciesMock[0].title,
  resumeSnapshot: {
    ...profile,
    id: 10001 + index,
    userId: 10001 + index,
    title: 'Frontend Developer',
    education: 'Высшее',
    expectedSalary: null,
    updatedAt: now(),
  },
  status: index === 0 ? 'interview' : index === 3 ? 'reviewing' : 'scored',
  createdAt: now(),
  updatedAt: now(),
}));

export const getVacancyApplications = (id: string) =>
  applications.filter((application) => application.vacancyId === Number(id));

export const countApplicationsByVacancy = () => {
  const counts = new Map<string, number>();
  for (const { vacancyId } of applications) {
    const key = String(vacancyId);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
};

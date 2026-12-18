import { Router, type Request } from 'express';
import { current } from '../session.ts';
import { vacanciesMock } from './vacancies.ts';
import { createVacancyRequestSchema } from '../../src/types/vacancies.ts';
import {
  UpdateCandidateResumeRequestSchema,
  type CandidateResumeResponse,
} from '../../src/types/candidateResume.ts';
import {
  changeStatusRequest,
  applyApplicationRequest,
  type Application,
} from '../../src/types/applications.ts';
import { defaultWeights, weightsSchema, type ApplicationScore } from '../../src/types/scoring.ts';
const router = Router();
const now = () => new Date().toISOString();
const resumes = new Map<number, CandidateResumeResponse>();
resumes.set(1, {
  id: 1,
  userId: 1,
  updatedAt: now(),
  title: 'Frontend-разработчик',
  experienceYears: 3,
  skills: ['React', 'TypeScript', 'Git', 'JavaScript'],
  about: 'Разрабатываю интерфейсы личных кабинетов и каталоги товаров.',
  education: 'Высшее',
  expectedSalary: 160000,
});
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
const applications: Application[] = examples.map(({ candidateName, ...profile }, index) => ({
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
const scores = new Map<number, ApplicationScore>();
const candidate = Router();

candidate.get('/resumes/my', (req, res) => res.json(resumes.get(current(req)!.id) ?? null));
candidate.put('/resumes/my', (req, res) => {
  const id = current(req)!.id;
  const data = UpdateCandidateResumeRequestSchema.safeParse(req.body).data;
  if (!data || !data.title.trim() || data.experienceYears < 0) return res.sendStatus(422);
  const resume = { ...data, id, userId: id, updatedAt: now() };
  resumes.set(id, resume);
  res.json(resume);
});
candidate.get('/applications/my', (req, res) =>
  res.json(applications.filter((a) => a.candidateId === current(req)!.id)),
);
candidate.post('/vacancies/:id/apply', (req, res) => {
  const user = current(req)!;
  const vacancy = vacanciesMock.find((v) => v.id === req.params.id && v.status === 'ACTIVE');
  const resume = resumes.get(user.id);
  const data = applyApplicationRequest.safeParse(req.body).data;
  if (!vacancy || !resume || !data) return res.sendStatus(400);
  const vacancyId = Number(vacancy.id);
  if (applications.some((a) => a.candidateId === user.id && a.vacancyId === vacancyId))
    return res.sendStatus(409);
  const application: Application = {
    id: applications.length + 1,
    candidateId: user.id,
    candidateEmail: user.email,
    candidateName: user.fullName,
    vacancyId,
    vacancyTitle: vacancy.title,
    resumeSnapshot: { ...resume },
    answers: data.answers,
    coverLetter: data.coverLetter,
    status: 'pending',
    createdAt: now(),
    updatedAt: now(),
  };
  applications.unshift(application);
  res.status(201).json(application);
});
router.use((req, res, next) =>
  current(req)?.role === 'candidate' ? candidate(req, res, next) : next(),
);
router.use((req, res, next) => {
  if (current(req)?.role !== 'hr') return res.sendStatus(403);
  next();
});
router.post('/vacancies', (req, res) => {
  const data = createVacancyRequestSchema.safeParse(req.body).data;
  if (!data || !data.title.trim() || !data.company.trim() || data.salaryMax < data.salaryMin)
    return res.sendStatus(422);
  const { requiredExperienceYears, ...fields } = data;
  const vacancy = {
    ...fields,
    id: String(vacanciesMock.length + 1),
    creatorId: String(current(req)!.id),
    requiredExperienceInYears: requiredExperienceYears,
    status: 'ACTIVE',
    createdAt: now(),
  };
  vacanciesMock.unshift(vacancy);
  res.status(201).json(vacancy);
});
function owned(req: Request) {
  return vacanciesMock.find(
    (v) => v.id === req.params.id && v.creatorId === String(current(req)?.id),
  );
}
router.delete('/vacancies/:id', (req, res) => {
  const vacancy = owned(req);
  if (!vacancy) return res.sendStatus(404);
  vacancy.status = 'ARCHIVED';
  res.json(vacancy);
});
router.get('/vacancies/:id/applications', (req, res) => {
  if (!owned(req)) return res.sendStatus(404);
  res.json(applications.filter((a) => a.vacancyId === Number(req.params.id)));
});
router.patch('/applications/:id/status', (req, res) => {
  const data = changeStatusRequest.safeParse(req.body).data;
  const item = applications.find(
    (a) =>
      a.id === Number(req.params.id) &&
      vacanciesMock.some(
        (v) => Number(v.id) === a.vacancyId && v.creatorId === String(current(req)?.id),
      ),
  );
  if (!item || !data) return res.sendStatus(400);
  item.status = data.status;
  item.updatedAt = now();
  res.json(item);
});
router.get('/vacancies/:id/scores', (req, res) => {
  if (!owned(req)) return res.sendStatus(404);
  res.json(
    applications
      .filter((a) => a.vacancyId === Number(req.params.id))
      .flatMap((a) => scores.get(a.id) ?? []),
  );
});
function calculate(vacancy: (typeof vacanciesMock)[number], weights: number[]) {
  return applications
    .filter((a) => a.vacancyId === Number(vacancy.id))
    .map((a) => {
      const resume = UpdateCandidateResumeRequestSchema.parse(a.resumeSnapshot);
      const skills = resume.skills.map((s) => s.toLowerCase());
      const matched = vacancy.requiredSkills.filter((s) => skills.includes(s.toLowerCase()));
      const missing = vacancy.requiredSkills.filter((s) => !matched.includes(s));
      const skillRatio = vacancy.requiredSkills.length
        ? matched.length / vacancy.requiredSkills.length
        : 1;
      const experience = vacancy.requiredExperienceInYears
        ? Math.min(1, resume.experienceYears / vacancy.requiredExperienceInYears)
        : 1;
      const completion = a.answers.filter(Boolean).length / a.answers.length;
      const points = [experience, skillRatio, completion].map(
        (ratio) => Math.round(ratio * 100) / 10,
      );
      const score = Math.round(points.reduce((sum, value, i) => sum + value * weights[i], 0) / 10);
      const result = {
        id: a.id,
        applicationId: a.id,
        points,
        weights,
        score,
        confidence: 0,
        verdict: score >= 75 ? 'В шорт-лист' : 'Требуется проверка',
        skillsMatch: { matched, missing },
        xaiPositiveFactors: experience === 1 ? ['Достаточный опыт'] : [],
        xaiNegativeFactors: experience < 1 ? ['Опыт ниже требований'] : [],
        calculatedAt: now(),
      };
      scores.set(a.id, result);
      if (a.status === 'pending') a.status = 'scored';
      return result;
    });
}
calculate(vacanciesMock[0], defaultWeights);
router.post('/vacancies/:id/score-all', (req, res) => {
  const vacancy = owned(req);
  if (!vacancy) return res.sendStatus(404);
  const weights = weightsSchema.safeParse(req.body?.weights ?? defaultWeights).data;
  if (!weights) return res.sendStatus(422);
  const scoredApplications = calculate(vacancy, weights);
  res.json({ scoredApplications, processedCount: scoredApplications.length, message: 'OK' });
});
export default router;

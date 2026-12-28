import type { Application } from '../src/types/applications';
import { codes, type Conditions, type Evaluation } from '../src/types/scoring';

const action =
  /развивал|разрабатывал|настроил|внедрил|провел|оптимизировал|запустил|реализовал|занимался/i;

// Детерминированная заглушка для текстовых моделей. Пустое поле не даёт баллов.
const textPoints = (text: string) => {
  return text.trim() ? Math.min(100, Math.ceil(text.trim().length / 2)) : 0;
};

export const evaluate = (
  item: Application,
  skills: string[],
  conditions: Conditions,
  version: number,
): Evaluation => {
  const { months, technology, weights } = conditions;
  const resume = item.resumeSnapshot;
  const actual = Math.round(resume.experienceYears * 12);
  const experience = resume.about ?? '';
  const answers = item.answers.join(' ').trim();

  const stack = experience
    .split('\n')
    .filter((line) => line.startsWith('Стек:'))
    .flatMap((line) => line.slice(5).split(','));

  const listed = new Set([...resume.skills, ...stack].map((skill) => skill.trim().toLowerCase()));
  const found = skills.filter((skill) => listed.has(skill.toLowerCase()));
  const missing = skills.filter((skill) => !listed.has(skill.toLowerCase()));
  const mention = item.coverLetter.toLowerCase().includes(technology.toLowerCase());
  const verb = item.coverLetter.match(action)?.[0];

  const points = {
    Y: Math.min(100, (100 * actual) / months),
    H: (100 * found.length) / skills.length,
    P: (mention ? 50 : 0) + (verb ? 50 : 0),
    E: textPoints(experience),
    Q: textPoints(answers),
  };

  const matchedSkills = found.join(', ') || 'Совпадений нет';
  const missingSkills = missing.length ? `. Не указано — ${missing.join(', ')}` : '';

  const reasons = {
    Y: `${actual} из ${months} мес.`,
    H: `Совпало ${found.length} из ${skills.length}. ${matchedSkills}${missingSkills}`,
    P: item.coverLetter.trim()
      ? [
          mention ? `Есть упоминание ${technology}` : `Нет упоминания ${technology}`,
          verb ? `Действие «${verb}»` : 'Действие не найдено',
        ].join('. ')
      : 'Письмо отсутствует',
    E: experience.slice(0, 200) || 'Опыт не описан',
    Q: answers.slice(0, 200) || 'Нет ответов',
  };

  const parts = codes
    .filter((code) => weights[code] > 0)
    .map((code) => ({
      code,
      points: points[code],
      reason: reasons[code],
      contribution: (points[code] * weights[code]) / 100,
    }));

  const score = parts.reduce((sum, part) => sum + part.contribution, 0);

  if (!Number.isFinite(score)) throw new Error('Ошибка расчёта');

  return { conditions, parts, score, version };
};

export const assignRanks = (values: Evaluation[]) => {
  if (values.length < 2) return;
  // Стабильная сортировка сохраняет очередь при одинаковом балле.
  values
    .sort((firstScore, secondScore) => secondScore.score - firstScore.score)
    .forEach((value, index) => {
      value.rank = index + 1;
    });
};

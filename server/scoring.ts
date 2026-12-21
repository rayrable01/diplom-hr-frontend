import { SHORTLIST_THRESHOLD, type ApplicationScore } from '../src/types/scoring.ts';
import type { Application } from '../src/types/applications.ts';
import type { Vacancy } from '../src/types/vacancies.ts';

export const calculateScore = (
  application: Application,
  vacancy: Vacancy,
  weights: number[],
): ApplicationScore => {
  const resume = application.resumeSnapshot;
  const skills = resume.skills.map((s) => s.toLowerCase());
  const matched = vacancy.requiredSkills.filter((s) => skills.includes(s.toLowerCase()));
  const missing = vacancy.requiredSkills.filter((s) => !matched.includes(s));
  const skillRatio = vacancy.requiredSkills.length
    ? matched.length / vacancy.requiredSkills.length
    : 1;
  const experience = vacancy.requiredExperienceInYears
    ? Math.min(1, resume.experienceYears / vacancy.requiredExperienceInYears)
    : 1;
  const completion = application.answers.filter(Boolean).length / application.answers.length;
  const points = [experience, skillRatio, completion].map((ratio) => Math.round(ratio * 100) / 10);
  const score = Math.round(points.reduce((sum, value, i) => sum + value * weights[i], 0) / 10);
  return {
    id: application.id,
    applicationId: application.id,
    points,
    weights,
    score,
    confidence: 0,
    verdict: score >= SHORTLIST_THRESHOLD ? 'В шорт-лист' : 'Требуется проверка',
    skillsMatch: { matched, missing },
    xaiPositiveFactors: experience === 1 ? ['Достаточный опыт'] : [],
    xaiNegativeFactors: experience < 1 ? ['Опыт ниже требований'] : [],
    calculatedAt: new Date().toISOString(),
  };
};

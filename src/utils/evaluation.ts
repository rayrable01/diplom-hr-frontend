import type { Vacancy } from '@/types/vacancies';
import { codes, criteria, type Conditions, type QueueFilter, type Ranking } from '@/types/scoring';
import type { Application } from '@/types/applications';

export const basic = { Y: 40, H: 45, P: 15, E: 0, Q: 0 };
export const extended = { Y: 15, H: 35, P: 10, E: 25, Q: 15 };

export const initialWeights = (vacancy: Vacancy) => {
  if (vacancy.requiredExperienceInYears > 0) return vacancy.questions.length ? extended : basic;

  return vacancy.questions.length
    ? { Y: 0, H: 60, P: 15, E: 10, Q: 15 }
    : { Y: 0, H: 60, P: 15, E: 25, Q: 0 };
};

export const formatWeights = ({ weights }: Conditions) =>
  codes
    .filter((key) => weights[key])
    .map((key) => `${criteria[key]} ${weights[key]}%`)
    .join(' · ');

export const prepareQueue = (applications: Application[], ranking?: Ranking) => {
  return applications.map((item) => {
    const result = ranking?.results[item.id];

    const text = [item.candidateName, item.resumeSnapshot.title, ...item.resumeSnapshot.skills]
      .join(' ')
      .toLowerCase();

    return { item, result, text };
  });
};

export const filterQueue = (rows: ReturnType<typeof prepareQueue>, filter: QueueFilter) => {
  const search = filter.search.trim().toLowerCase().replace(/^№\s*/, '');
  const byId = /^\d+$/.test(search);
  const months = Number(filter.months);

  const visible = rows.filter(({ item, text, result }) => {
    if (filter.stage && filter.stage !== item.status) return false;
    if (filter.mode === 'waiting' && (result?.batch || result?.individual)) return false;
    if (filter.mode === 'evaluated' && !result?.batch && !result?.individual) return false;
    if (Math.round(item.resumeSnapshot.experienceYears * 12) < months) return false;

    return !search || (byId ? String(item.id) === search : text.includes(search));
  });

  if (filter.order === 'new') visible.reverse();

  if (filter.order === 'rank')
    visible.sort(
      (firstRow, secondRow) =>
        (secondRow.result?.batch?.score ?? -1) - (firstRow.result?.batch?.score ?? -1),
    );

  return visible;
};

import clsx from 'clsx';
import layout from '@/ui/shared/layout.module.css';
import type { FC, ReactNode } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetConfigQuery } from '@/api/serviceApi/config';
import { useApplicationsQuery } from '@/api/applications';
import { useScoresQuery } from '@/api/scoring';
import { useRecruiterVacancies } from '@/hooks/useRecruiterVacancies';
import type { VacancyResults } from '@/types/recruiter';
import Panel from '@/ui/Panel/Panel';
import VacancySidebar from './VacancySidebar/VacancySidebar';
import styles from './RecruiterTemplate.module.css';

interface RecruiterTemplateProps {
  children: (results: VacancyResults) => ReactNode;
}

export const RecruiterTemplate: FC<RecruiterTemplateProps> = ({ children }) => {
  const [params, setParams] = useSearchParams();
  const { vacancies, isError } = useRecruiterVacancies();
  const selected =
    vacancies?.find((vacancy) => vacancy.id === params.get('vacancy')) ?? vacancies?.[0];
  const { data: config } = useGetConfigQuery();
  const scoringEnabled = Boolean(config?.features.aiScoring);
  const { currentData: applications, isError: applicationsError } = useApplicationsQuery(
    selected?.id ?? skipToken,
    { refetchOnMountOrArgChange: true },
  );
  const {
    currentData: scores,
    isFetching,
    isError: scoresError,
  } = useScoresQuery(
    scoringEnabled && selected && applications
      ? { id: selected.id, applicationIds: applications.map((item) => item.id) }
      : skipToken,
    {
      refetchOnMountOrArgChange: true,
    },
  );

  if (!vacancies)
    return <p className={styles.message}>{isError ? 'Ошибка загрузки' : 'Загрузка…'}</p>;
  if (!selected)
    return (
      <p className={styles.message}>
        <Link to="/recruiter/vacancies">Создать первую вакансию →</Link>
      </p>
    );

  return (
    <div className={styles.shell}>
      <VacancySidebar vacancy={selected} />
      <section className={clsx(layout.stack, styles.content)} key={selected.id}>
        <select
          className={styles.picker}
          aria-label="Вакансия"
          value={selected.id}
          onChange={(event) => setParams({ vacancy: event.target.value })}
        >
          {vacancies.map((vacancy) => (
            <option key={vacancy.id} value={vacancy.id}>
              {vacancy.title} · {vacancy.company} #{vacancy.id}
            </option>
          ))}
        </select>
        {!applications && <p>{applicationsError ? 'Ошибка загрузки откликов' : 'Загрузка…'}</p>}
        {applications?.length === 0 && <Panel>На эту вакансию пока нет откликов.</Panel>}
        {scoresError && <span role="alert">Не удалось получить оценки</span>}
        {applications &&
          applications.length > 0 &&
          children({
            vacancyId: selected.id,
            applications,
            scores: scores ?? [],
            scoringEnabled,
            isFetchingScores: isFetching,
          })}
      </section>
    </div>
  );
};

export default RecruiterTemplate;

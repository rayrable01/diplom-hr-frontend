import { useState, type FC } from 'react';
import controls from '@/ui/shared/controls.module.css';

import styles from './VacanciesTemplate.module.css';
import { useGetVacanciesQuery } from '@/api/vacancies';
import { VacanciesList } from './VacanciesList/VacanciesList';
import { VacanciesEmptyState } from './VacanciesEmptyState/VacanciesEmptyState';
import { VacanciesError } from './VacanciesError/VacanciesError';
import { SpinnerLoader } from '@/ui/SpinnerLoader/SpinnerLoader';

interface VacanciesTemplateProps {
  search: string;
  experience: string;
}

export const VacanciesTemplate: FC<VacanciesTemplateProps> = ({ search, experience }) => {
  const [sort, setSort] = useState('date');
  const { data: vacancies, isLoading, isError, refetch } = useGetVacanciesQuery({});

  const data = vacancies?.filter(
    (v) =>
      v.status === 'ACTIVE' &&
      (!experience || v.requiredExperienceInYears <= Number(experience)) &&
      search
        .toLowerCase()
        .split(/[, ]+/)
        .every((word) =>
          [v.title, v.company, ...v.requiredSkills].join(' ').toLowerCase().includes(word),
        ),
  );
  data?.sort((a, b) =>
    sort === 'salary'
      ? (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1)
      : Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  const hasVacancies = Boolean(data && data.length > 0);
  const isEmpty = !isLoading && !isError && (!data || data.length === 0);

  return (
    <div className={styles.container}>
      <div className={styles.results}>
        <h2 aria-live="polite">Подходящие вакансии {data && <small>{data.length}</small>}</h2>
        <select
          aria-label="Сортировка вакансий"
          className={controls.control}
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <option value="date">Сначала новые</option>
          <option value="salary">По зарплате</option>
        </select>
      </div>

      <div className={styles.cardsList} aria-label="Список вакансий">
        {isLoading && <SpinnerLoader />}

        {isError && <VacanciesError onRetry={() => refetch()} />}

        {isEmpty && <VacanciesEmptyState />}

        {hasVacancies && data && !isLoading && !isError && <VacanciesList vacanciesList={data} />}
      </div>
    </div>
  );
};

export default VacanciesTemplate;

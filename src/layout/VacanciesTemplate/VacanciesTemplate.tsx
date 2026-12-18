import VacanciesHeader from '@/components/VacanciesHeader/VacanciesHeader';

import styles from './VacanciesTemplate.module.css';
import { useGetVacanciesQuery } from '@/api/vacanices';
import { VacanciesList } from './VacanciesList/VacanciesList';
import { VacanciesEmptyState } from './VacanciesEmptyState/VacanciesEmptyState';
import { VacanciesError } from './VacanciesError/VacanciesError';
import { SpinnerLoader } from '@/ui/SpinnerLoader/SpinnerLoader';

export const VacanciesTemplate = ({
  search,
  experience,
}: {
  search: string;
  experience: string;
}) => {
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
  const hasVacancies = Boolean(data && data.length > 0);
  const isEmpty = !isLoading && !isError && (!data || data.length === 0);

  return (
    <div className={styles.container}>
      <VacanciesHeader />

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

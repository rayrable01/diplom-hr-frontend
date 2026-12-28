import { filterVacancies } from '@/utils/vacancies';
import { getPagination } from '@/utils/pagination';
import { useState } from 'react';
import { useGetVacanciesQuery } from '@/api/vacancies';
import { useGetMeQuery } from '@/api/auth';
import { useGetFavoritesQuery, useGetMyApplicationsQuery } from '@/api/applications';
import type { VacancyFilters } from '@/types/vacancies';
import { VacanciesHeader } from '@/components/VacanciesHeader/VacanciesHeader';
import { VacanciesFilterBar } from '@/components/VacanciesFilterBar/VacanciesFilterBar';
import { VacancyPagination } from '@/components/VacancyPagination/VacancyPagination';
import { FiltersTemplate } from '@/layout/FiltersTemplate/FiltersTemplate';
import { VacanciesList } from './VacanciesList/VacanciesList';
import { VacanciesEmptyState } from './VacanciesEmptyState/VacanciesEmptyState';
import { VacanciesError } from './VacanciesError/VacanciesError';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './VacanciesTemplate.module.css';

const initial = {
  search: '',
  city: '',
  format: '',
  salary: '',
  experience: '',
  tab: 'all',
  sort: 'default',
};

const pageSize = 10;

export const VacanciesTemplate = () => {
  const { isCandidate } = useGetMeQuery(undefined, {
    selectFromResult: ({ currentData }) => ({ isCandidate: currentData?.role === 'candidate' }),
  });
  const { data = [], isLoading, isError, refetch } = useGetVacanciesQuery();

  const favoritesQuery = useGetFavoritesQuery(undefined, { skip: !isCandidate });
  const applicationsQuery = useGetMyApplicationsQuery(undefined, { skip: !isCandidate });

  const [filter, setFilter] = useState(initial);
  const [page, setPage] = useState(1);
  const [resetKey, resetSearch] = useState(0);

  const favorites = new Set(favoritesQuery.currentData);
  const applied = new Set(applicationsQuery.currentData?.map((item) => item.vacancyId));
  const { matching, visible } = filterVacancies(data, filter, favorites, applied);
  const { currentPage, startIndex, endIndex } = getPagination(page, visible.length, pageSize);

  const updateFilters = (patch: Partial<VacancyFilters>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const resetFilters = () => {
    updateFilters(initial);
    resetSearch((key) => key + 1);
  };

  return (
    <>
      <VacanciesHeader
        key={resetKey}
        search={filter.search}
        change={(search) => updateFilters({ search })}
      />
      <h1>
        Вакансии{filter.search ? ` «${filter.search}»` : ''}{' '}
        <span className={styles.count}>{visible.length}</span>
      </h1>
      <div className={styles.container}>
        <FiltersTemplate
          cities={[...new Set(data.map((vacancy) => vacancy.city))]}
          filter={filter}
          change={updateFilters}
          reset={resetFilters}
        />
        <div className={ui.stack}>
          <VacanciesFilterBar
            filter={filter}
            change={updateFilters}
            all={matching.length}
            saved={matching.filter((vacancy) => favorites.has(vacancy.id)).length}
            applied={matching.filter((vacancy) => applied.has(vacancy.id)).length}
            signedIn={isCandidate}
          />
          {isLoading || favoritesQuery.isLoading || applicationsQuery.isLoading ? (
            <QueryState />
          ) : isError || applicationsQuery.isError || favoritesQuery.isError ? (
            <VacanciesError
              onRetry={() => {
                if (applicationsQuery.isError) void applicationsQuery.refetch();
                if (favoritesQuery.isError) void favoritesQuery.refetch();

                void refetch();
              }}
            />
          ) : visible.length ? (
            <VacanciesList
              items={visible.slice(startIndex, endIndex)}
              favorites={favorites}
              applied={applied}
            />
          ) : (
            <VacanciesEmptyState onReset={resetFilters} />
          )}
          <VacancyPagination
            page={currentPage}
            total={visible.length}
            size={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>
    </>
  );
};

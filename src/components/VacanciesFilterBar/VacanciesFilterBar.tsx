import { Switches } from '@/ui/Workspace/Switches';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './VacanciesFilterBar.module.css';
import type { VacancyFilters } from '@/types/vacancies';

interface Props {
  filter: VacancyFilters;
  change: (patch: Partial<VacancyFilters>) => void;
  all: number;
  saved: number;
  applied: number;
  signedIn: boolean;
}

export const VacanciesFilterBar = ({ filter, change, all, saved, applied, signedIn }: Props) => {
  return (
    <div className={ui.row}>
      {signedIn ? (
        <Switches
          label="Мои вакансии"
          value={filter.tab}
          onChange={(tab) => change({ tab })}
          options={[
            ['all', 'Все', all],
            ['saved', 'Избранное', saved],
            ['applied', 'Отклики', applied],
          ]}
        />
      ) : null}
      <select
        className={styles.sort}
        aria-label="Сортировка вакансий"
        value={filter.sort}
        onChange={(event) => change({ sort: event.target.value })}
      >
        <option value="default">По умолчанию</option>
        <option value="new">Сначала новые</option>
        <option value="salary">По доходу</option>
      </select>
    </div>
  );
};

import { FilterPanel } from '@/ui/Workspace/FilterPanel';
import { stages } from '@/types/applications';
import type { QueueFilter } from '@/types/scoring';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './CandidateQueue.module.css';

interface Props {
  filter: QueueFilter;
  change: (patch: Partial<QueueFilter>) => void;
  reset: () => void;
}

export const QueueFilters = ({ filter, change, reset }: Props) => {
  return (
    <FilterPanel reset={reset} active={[filter.stage, filter.months].filter(Boolean).length}>
      <div className={styles.filters}>
        <label className={ui.field}>
          Этап подбора
          <select
            className={ui.input}
            value={filter.stage}
            onChange={(event) => change({ stage: event.target.value })}
          >
            <option value="">Все этапы</option>
            {Object.entries(stages).map(([key, title]) => (
              <option key={key} value={key}>
                {title}
              </option>
            ))}
          </select>
        </label>

        <label className={ui.field}>
          Опыт работы
          <select
            className={ui.input}
            value={filter.months}
            onChange={(event) => change({ months: event.target.value })}
          >
            <option value="">Любой опыт</option>
            <option value="12">От 1 года</option>
            <option value="36">От 3 лет</option>
            <option value="60">От 5 лет</option>
          </select>
        </label>
        <span className={ui.muted}>
          Фильтры меняют список на экране. В массовую оценку войдут все отклики вакансии.
        </span>
      </div>
    </FilterPanel>
  );
};

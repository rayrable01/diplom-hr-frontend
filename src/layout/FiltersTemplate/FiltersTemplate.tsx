import { FilterPanel } from '@/ui/Workspace/FilterPanel';
import type { VacancyFilters } from '@/types/vacancies';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './FiltersTemplate.module.css';
import { Choice } from './Choice';

interface Props {
  filter: VacancyFilters;
  change: (patch: Partial<VacancyFilters>) => void;
  reset: () => void;
  cities: string[];
}

export const FiltersTemplate = ({ filter, change, reset, cities }: Props) => {
  return (
    <FilterPanel
      reset={reset}
      active={[filter.city, filter.salary, filter.format, filter.experience].filter(Boolean).length}
    >
      <div className={styles.filters}>
        <label className={ui.field}>
          Регион
          <select
            className={ui.input}
            value={filter.city}
            onChange={(event) => change({ city: event.target.value })}
          >
            <option value="">Все города</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>

        <label className={ui.field}>
          Доход от, ₽
          <input
            className={ui.input}
            type="number"
            min="0"
            placeholder="Не важно"
            value={filter.salary}
            onChange={(event) => change({ salary: event.target.value })}
          />
        </label>

        <label className={ui.field}>
          Опыт работы
          <select
            className={ui.input}
            value={filter.experience}
            onChange={(event) => change({ experience: event.target.value })}
          >
            <option value="">Любой</option>
            <option value="0">Без опыта</option>
            <option value="1">До 1 года</option>
            <option value="3">До 3 лет</option>
            <option value="5">До 5 лет</option>
          </select>
        </label>

        <fieldset className={styles.radio}>
          <legend>Формат работы</legend>
          {['', 'Удалённо', 'Гибрид', 'Офис'].map((value) => (
            <Choice
              key={value}
              value={value}
              current={filter.format}
              select={() => change({ format: value })}
            />
          ))}
        </fieldset>
      </div>
    </FilterPanel>
  );
};

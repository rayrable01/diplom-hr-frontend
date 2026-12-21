import clsx from 'clsx';
import controls from '@/ui/shared/controls.module.css';
import type { FC } from 'react';
import { Search } from 'lucide-react';
import type { CandidateFilters } from '@/types/applications';
import { stages } from '@/utils/hiring';
import Tabs from '@/ui/Tabs/Tabs';
import styles from './CandidateFilterBar.module.css';

interface CandidateFilterBarProps {
  filters: CandidateFilters;
  onChange: (filters: CandidateFilters) => void;
  total: number;
  shortlistCount?: number;
}

export const CandidateFilterBar: FC<CandidateFilterBarProps> = ({
  filters,
  onChange,
  total,
  shortlistCount,
}) => {
  const { shortlistOnly, search, status } = filters;
  return (
    <>
      <Tabs>
        <button
          type="button"
          aria-pressed={!shortlistOnly}
          onClick={() => onChange({ ...filters, shortlistOnly: false })}
        >
          Все кандидаты · {total}
        </button>
        {shortlistCount !== undefined && (
          <button
            type="button"
            aria-pressed={shortlistOnly}
            onClick={() => onChange({ ...filters, shortlistOnly: true })}
          >
            Шорт-лист · {shortlistCount}
          </button>
        )}
      </Tabs>
      <div className={styles.tools}>
        <label className={styles.search}>
          <Search size={17} />
          <input
            className={clsx(controls.control, styles.input)}
            aria-label="Поиск кандидатов"
            type="search"
            placeholder="Имя, почта или навык"
            value={search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
          />
        </label>
        <select
          className={controls.control}
          aria-label="Этап подбора"
          value={status}
          onChange={(event) => onChange({ ...filters, status: event.target.value })}
        >
          <option value="">Все этапы</option>
          {Object.entries(stages).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </div>
    </>
  );
};

export default CandidateFilterBar;

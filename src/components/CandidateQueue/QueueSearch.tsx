import type { QueueFilter } from '@/types/scoring';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './CandidateQueue.module.css';

interface Props {
  filter: QueueFilter;
  onFilterChange: (patch: Partial<QueueFilter>) => void;
}

export const QueueSearch = ({ filter, onFilterChange }: Props) => (
  <div className={styles.search}>
    <input
      type="search"
      className={ui.input}
      placeholder="Имя, навык или номер отклика"
      aria-label="Поиск откликов"
      value={filter.search}
      onChange={(event) => onFilterChange({ search: event.target.value })}
    />
    <select
      className={ui.input}
      aria-label="Сортировка"
      value={filter.order}
      onChange={(event) => onFilterChange({ order: event.target.value })}
    >
      <option value="date">По поступлению</option>
      <option value="new">Сначала новые</option>
      <option value="rank">По рейтингу</option>
    </select>
  </div>
);

import type { FC } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import styles from './FiltersTemplate.module.css';

interface FiltersTemplateProps {
  search: string;
  experience: string;
  onSearch: (value: string) => void;
  onExperience: (value: string) => void;
}

export const FiltersTemplate: FC<FiltersTemplateProps> = ({
  search,
  experience,
  onSearch,
  onExperience,
}) => {
  return (
    <aside className={styles.filtersContainer} aria-label="Фильтры вакансий">
      {/* Шапка фильтров */}
      <div className={styles.header}>
        <h2 className={styles.title}>Фильтры</h2>
        <button
          type="button"
          onClick={() => {
            onSearch('');
            onExperience('');
          }}
          className={styles.resetButton}
        >
          <span>Сбросить всё</span>
          <RotateCcw className={styles.resetIcon} />
        </button>
      </div>

      {/* Ключевые слова */}
      <div className={styles.filterGroup}>
        <label className={styles.filterLabel} htmlFor="keywords">
          Ключевые слова
        </label>
        <div className={styles.inputWrapper}>
          <input
            id="keywords"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            type="text"
            className={`${styles.input} ${styles.inputWithIconRight}`}
            placeholder="Например, React, TypeScript..."
          />
          <Search size={16} className={styles.iconRight} />
        </div>
      </div>

      <label className={styles.filterGroup}>
        Мой опыт, лет
        <input
          className={styles.input}
          type="number"
          min="0"
          step="0.5"
          value={experience}
          onChange={(event) => onExperience(event.target.value)}
        />
      </label>
    </aside>
  );
};

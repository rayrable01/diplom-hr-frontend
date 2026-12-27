import type { FormEvent } from 'react';
import { Search } from 'lucide-react';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './VacanciesHeader.module.css';

interface Props {
  search: string;
  change: (text: string) => void;
}

export const VacanciesHeader = ({ search, change }: Props) => {
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    change(String(new FormData(event.currentTarget).get('search')).trim());
  };

  return (
    <form className={styles.search} role="search" onSubmit={handleSearch}>
      <label className={styles.box}>
        <Search size={22} />
        <input
          aria-label="Поиск вакансий"
          name="search"
          type="search"
          placeholder="Должность, навык или компания"
          defaultValue={search}
        />
      </label>

      <button className={ui.primary}>Найти</button>
    </form>
  );
};

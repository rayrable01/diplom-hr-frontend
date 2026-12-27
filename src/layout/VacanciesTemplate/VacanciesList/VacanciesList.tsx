import { VacancyCard } from '@/components/VacancyCard/VacancyCard';
import type { Vacancy } from '@/types/vacancies';
import styles from './VacanciesList.module.css';

interface Props {
  items: Vacancy[];
  applied: Set<string>;
  favorites: Set<string>;
}

export const VacanciesList = ({ items, applied, favorites }: Props) => {
  return (
    <ul className={styles.list}>
      {items.map((vacancy) => (
        <VacancyCard
          key={vacancy.id}
          vacancyData={vacancy}
          applied={applied.has(vacancy.id)}
          saved={favorites.has(vacancy.id)}
        />
      ))}
    </ul>
  );
};

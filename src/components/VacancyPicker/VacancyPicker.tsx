import { useSearchParams } from 'react-router-dom';
import type { Vacancy } from '@/types/vacancies';
import ui from '@/ui/Workspace/Workspace.module.css';

interface Props {
  items: Vacancy[];
  id: string;
}

export const VacancyPicker = ({ items, id }: Props) => {
  const [, setSearchParams] = useSearchParams();

  return (
    <select
      value={id}
      aria-label="Вакансия"
      className={ui.input}
      onChange={(event) => setSearchParams({ vacancy: event.target.value })}
    >
      {items.map((vacancy) => (
        <option key={vacancy.id} value={vacancy.id}>
          {vacancy.title}
          {vacancy.status === 'archived' ? ' · Архив' : ''}
        </option>
      ))}
    </select>
  );
};

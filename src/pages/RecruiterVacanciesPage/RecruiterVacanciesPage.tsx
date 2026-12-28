import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useGetVacanciesQuery } from '@/api/vacancies';
import { RecruiterVacancyCard } from '@/components/RecruiterVacancyCard/RecruiterVacancyCard';
import { VacancyEditor } from '@/components/VacancyEditor/VacancyEditor';
import { Container } from '@/ui/Container/Container';
import { Switches } from '@/ui/Workspace/Switches';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';
import type { Vacancy } from '@/types/vacancies';

export const RecruiterVacanciesPage = () => {
  const {
    currentData: data = [],
    isLoading,
    isError,
    refetch,
  } = useGetVacanciesQuery('mine', { refetchOnMountOrArgChange: true });

  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState<Vacancy | 'new'>();

  const visible = data.filter((vacancy) => status === 'all' || vacancy.status === status);

  return (
    <Container className={ui.page}>
      <div className={ui.row}>
        <h1>Мои вакансии</h1>
        <button className={ui.primary} onClick={() => setEditing('new')}>
          <Plus size={18} />
          Создать вакансию
        </button>
      </div>
      <Switches
        value={status}
        onChange={setStatus}
        label="Статус вакансии"
        options={[
          ['all', 'Все', data.length],
          ['active', 'Активные', data.filter((vacancy) => vacancy.status === 'active').length],
          ['draft', 'Черновики', data.filter((vacancy) => vacancy.status === 'draft').length],
          ['archived', 'Архив', data.filter((vacancy) => vacancy.status === 'archived').length],
        ]}
      />
      {isError || isLoading ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : visible.length ? (
        <div className={ui.list}>
          {visible.map((item) => (
            <RecruiterVacancyCard key={item.id} item={item} edit={() => setEditing(item)} />
          ))}
        </div>
      ) : (
        <div className={ui.empty}>В этом разделе пока нет вакансий</div>
      )}
      {editing ? (
        <VacancyEditor
          vacancy={editing === 'new' ? undefined : editing}
          close={() => setEditing(undefined)}
          onSave={() => {
            setEditing(undefined);
            setStatus('all');
          }}
        />
      ) : null}
    </Container>
  );
};

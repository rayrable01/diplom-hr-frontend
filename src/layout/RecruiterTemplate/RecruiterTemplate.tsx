import { Link, useSearchParams } from 'react-router-dom';
import { useGetVacanciesQuery } from '@/api/vacancies';
import { Container } from '@/ui/Container/Container';
import { VacancyPicker } from '@/components/VacancyPicker/VacancyPicker';
import { CandidateQueue } from '@/components/CandidateQueue/CandidateQueue';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './RecruiterTemplate.module.css';

const titles = { incoming: 'Отклики', ranking: 'Рейтинг кандидатов', analytics: 'Аналитика найма' };

interface Props {
  view: keyof typeof titles;
}

export const RecruiterTemplate = ({ view }: Props) => {
  const [searchParams] = useSearchParams();
  const { currentData: data, isLoading, isError, refetch } = useGetVacanciesQuery('mine');

  const items = data?.filter((vacancy) => vacancy.status !== 'draft') ?? [];
  const requestedId = searchParams.get('vacancy');
  const vacancy = requestedId ? items.find((vacancy) => vacancy.id === requestedId) : items[0];

  return (
    <Container className={ui.page}>
      <div className={ui.row}>
        <h1>{titles[view]}</h1>
        {vacancy ? (
          <div className={styles.picker}>
            <VacancyPicker items={items} id={vacancy.id} />
          </div>
        ) : null}
      </div>

      {isError || isLoading ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : vacancy ? (
        <CandidateQueue key={vacancy.id} vacancy={vacancy} view={view} />
      ) : (
        <div className={ui.empty}>
          {requestedId ? 'Вакансия недоступна.' : 'Для начала работы'}{' '}
          <Link className={ui.link} to="/recruiter/vacancies">
            {requestedId ? 'К моим вакансиям' : 'опубликуйте вакансию'}
          </Link>
        </div>
      )}
    </Container>
  );
};

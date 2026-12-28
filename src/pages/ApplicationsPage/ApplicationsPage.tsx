import { Link } from 'react-router-dom';
import { useGetMyApplicationsQuery } from '@/api/applications';
import { ApplicationCard } from '@/components/ApplicationCard/ApplicationCard';
import { Container } from '@/ui/Container/Container';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';

export const ApplicationsPage = () => {
  const {
    currentData: data,
    isError,
    isLoading,
    refetch,
  } = useGetMyApplicationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });

  return (
    <Container className={ui.page} size="md">
      <div className={ui.row}>
        <h1>Мои отклики</h1>
        <Link className={ui.primary} to="/vacancies">
          Найти вакансии
        </Link>
      </div>

      {isError || isLoading ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : data?.length ? (
        data.map((item) => <ApplicationCard key={item.id} item={item} />)
      ) : (
        <div className={ui.empty}>Вы ещё не откликались на вакансии</div>
      )}
    </Container>
  );
};

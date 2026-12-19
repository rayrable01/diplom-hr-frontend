import { isFastApi } from '@/api/serviceApi/apiRouter';
import { useGetVacanciesQuery } from '@/api/vacancies';
import { Link } from 'react-router-dom';
import { useMyApplicationsQuery } from '@/api/applications';
import AccountTemplate from '@/layout/AccountTemplate/AccountTemplate';
import ApplicationCard from '@/components/ApplicationCard/ApplicationCard';

const ApplicationsPage = () => {
  const {
    data: applications,
    isLoading,
    isError,
  } = useMyApplicationsQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: vacancies } = useGetVacanciesQuery({}, { skip: !isFastApi });
  const titles = new Map(vacancies?.map((v) => [v.id, v.title]));
  return (
    <AccountTemplate title="Мои отклики">
      {isLoading && 'Загрузка…'}
      {isError && 'Ошибка загрузки'}
      {applications?.length === 0 && (
        <Link to="/vacancies">Откликов пока нет. Перейти к вакансиям →</Link>
      )}
      {applications?.map((application) => (
        <ApplicationCard
          key={application.id}
          application={application}
          title={titles.get(String(application.vacancyId))}
        />
      ))}
    </AccountTemplate>
  );
};

export default ApplicationsPage;

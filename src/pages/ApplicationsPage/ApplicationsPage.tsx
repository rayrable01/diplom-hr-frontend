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
  return (
    <AccountTemplate title="Мои отклики">
      {isLoading && 'Загрузка…'}
      {isError && 'Ошибка загрузки'}
      {applications?.length === 0 && (
        <Link to="/vacancies">Откликов пока нет. Перейти к вакансиям →</Link>
      )}
      {applications?.map((application) => (
        <ApplicationCard key={application.id} application={application} />
      ))}
    </AccountTemplate>
  );
};

export default ApplicationsPage;

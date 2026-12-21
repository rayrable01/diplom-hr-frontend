import { useRecruiterVacancies } from '@/hooks/useRecruiterVacancies';
import AccountTemplate from '@/layout/AccountTemplate/AccountTemplate';
import CreateVacancyButton from '@/components/CreateVacancyButton/CreateVacancyButton';
import RecruiterVacancyCard from '@/components/RecruiterVacancyCard/RecruiterVacancyCard';

const RecruiterVacanciesPage = () => {
  const { vacancies, isError } = useRecruiterVacancies();

  return (
    <AccountTemplate title="Мои вакансии" actions={<CreateVacancyButton />}>
      {!vacancies && (isError ? 'Ошибка загрузки' : 'Загрузка…')}
      {vacancies?.length === 0 && <p>Создайте первую вакансию для приёма откликов.</p>}
      {vacancies?.map((vacancy) => (
        <RecruiterVacancyCard key={vacancy.id} vacancy={vacancy} />
      ))}
    </AccountTemplate>
  );
};

export default RecruiterVacanciesPage;

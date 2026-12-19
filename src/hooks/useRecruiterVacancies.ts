import { useGetMeQuery } from '@/api/auth';
import { useGetVacanciesQuery } from '@/api/vacancies';

export const useRecruiterVacancies = () => {
  const { data: user, isError: isUserError } = useGetMeQuery();
  const { data, isError } = useGetVacanciesQuery(
    {},
    { skip: !user, refetchOnMountOrArgChange: true },
  );
  const vacancies = user && data?.filter(({ creatorId }) => creatorId === String(user.id));

  return { vacancies, isError: isUserError || isError };
};

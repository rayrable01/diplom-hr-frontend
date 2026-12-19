import { useGetMeQuery } from '@/api/auth';
import AccountTemplate from '@/layout/AccountTemplate/AccountTemplate';
import UserProfileCard from '@/components/UserProfileCard/UserProfileCard';

const PersonalPage = () => {
  const { data: user, isError } = useGetMeQuery();

  return (
    <AccountTemplate title="Личный кабинет">
      {user && <UserProfileCard user={user} />}
      {isError && <p role="alert">Не удалось загрузить профиль</p>}
    </AccountTemplate>
  );
};

export default PersonalPage;

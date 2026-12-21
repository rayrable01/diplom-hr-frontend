import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';
import { useLogoutMutation } from '@/api/auth';
interface LogoutButtonProps {
  className: string;
}

export const LogoutButton = ({ className }: LogoutButtonProps) => {
  const [logout, { isLoading, isError }] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logout();
    if (result.error) return;
    dispatch(baseApi.util.resetApiState());
    navigate('/vacancies');
  };

  return (
    <>
      <button type="button" className={className} disabled={isLoading} onClick={handleLogout}>
        Выйти
      </button>
      {isError && <span role="alert">Ошибка выхода</span>}
    </>
  );
};
export default LogoutButton;

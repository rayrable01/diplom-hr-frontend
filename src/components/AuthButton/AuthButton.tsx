import { lazy, Suspense, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { authApi, useLogoutMutation, useGetMeQuery } from '@/api/auth';
import type { User } from '@/types/auth';
import { initials } from '@/utils/display';
import { Skeleton } from '@/ui/Skeleton/Skeleton';
import { Modal } from '@/ui/Modal/Modal';
import styles from './AuthButton.module.css';

const LoginTemplate = lazy(() =>
  import('@/layout/Authentication/LoginTemplate/LoginTemplate').then(({ LoginTemplate }) => ({
    default: LoginTemplate,
  })),
);

const RegisterTemplate = lazy(() =>
  import('@/layout/Authentication/RegisterTemplate/RegisterTemplate').then(
    ({ RegisterTemplate }) => ({ default: RegisterTemplate }),
  ),
);

interface Props {
  isLoading?: boolean;
}

export const AuthButton = ({ isLoading }: Props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: user } = useGetMeQuery();
  const [logout, logoutState] = useLogoutMutation();

  const [dialog, setDialog] = useState<'auth' | 'register' | null>(null);

  const handleAuthenticated = (account: User) => {
    dispatch(
      authApi.util.upsertQueryEntries([{ endpointName: 'getMe', arg: undefined, value: account }]),
    );
    setDialog(null);
    navigate(account.role === 'hr' ? '/recruiter/vacancies' : '/vacancies', { replace: true });
  };

  const handleLogout = async () => {
    const result = await logout();

    if ('error' in result) return;

    dispatch(authApi.util.resetApiState());
    navigate('/vacancies', { replace: true });
  };

  if (isLoading) return <Skeleton width="120px" height="32px" />;

  if (user) {
    return (
      <div className={styles.group}>
        {logoutState.isError ? (
          <span role="alert">Не удалось выйти. Попробуйте ещё раз.</span>
        ) : null}

        <Link
          className={styles.avatar}
          to={user.role === 'hr' ? '/recruiter/personal' : '/personal'}
          aria-label={user.fullName}
        >
          {initials(user.fullName)}
        </Link>

        <button
          disabled={logoutState.isLoading}
          className={styles.button}
          aria-label="Выйти"
          onClick={handleLogout}
        >
          <LogOut size={17} />
        </button>
      </div>
    );
  }

  return (
    <>
      <button className={styles.login} onClick={() => setDialog('auth')}>
        Войти
      </button>

      <Modal
        isOpen={dialog !== null}
        onClose={() => setDialog(null)}
        title={dialog === 'auth' ? 'Вход' : 'Регистрация'}
        size="sm"
      >
        <Suspense fallback={<span>Загрузка…</span>}>
          {dialog === 'auth' ? (
            <LoginTemplate onSwitchToRegister={setDialog} onAuthenticated={handleAuthenticated} />
          ) : (
            <RegisterTemplate onSwitchToLogin={setDialog} onAuthenticated={handleAuthenticated} />
          )}
        </Suspense>
      </Modal>
    </>
  );
};

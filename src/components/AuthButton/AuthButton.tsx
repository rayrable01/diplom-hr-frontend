import { isFastApi } from '@/api/serviceApi/apiRouter';
import { useGetMeQuery } from '@/api/auth';
import LogoutButton from '@/components/LogoutButton/LogoutButton';
import type { FC } from 'react';
import { useState } from 'react';
import { Skeleton } from '@/ui/Skeleton/Skeleton';
import Modal from '@/ui/Modal/Modal';
import styles from './AuthButton.module.css';
import RegisterTemplate from '@/layout/Authentication/RegisterTemplate/RegisterTemplate';
import LoginTemplate from '@/layout/Authentication/LoginTemplate/LoginTemplate';

interface AuthButtonProps {
  isLoading?: boolean;
}

export const AuthButton: FC<AuthButtonProps> = ({ isLoading }) => {
  const [registered, setRegistered] = useState(false);
  const [isOpen, setIsModalOpen] = useState(false);
  const [authState, setAuthState] = useState<'auth' | 'register'>('auth');
  const { data: user } = useGetMeQuery();

  const titleValue = authState === 'register' ? 'Зарегистрироваться' : 'Авторизация';

  if (isLoading && !isOpen) {
    return <Skeleton width="60px" height="24px" radius="4px" />;
  }

  if (user) return <LogoutButton className={styles.button} />;

  return (
    <>
      <button
        type="button"
        className={styles.button}
        onClick={() => {
          setRegistered(false);
          setIsModalOpen(true);
        }}
      >
        Войти
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsModalOpen(false)} title={titleValue} size="sm">
        {authState === 'register' ? (
          <RegisterTemplate
            onSwitchToLogin={setAuthState}
            onModalOpen={() => {
              setRegistered(true);
              setAuthState('auth');
            }}
          />
        ) : (
          <>
            {registered && <p role="status">Аккаунт создан. Войдите с указанными данными.</p>}
            <p>{isFastApi ? 'Локальный FastAPI' : 'Демо-вход'} · пароль demo123</p>
            <p>
              Соискатель — candidate@example.com
              <br />
              HR — hr@example.com
            </p>
            <LoginTemplate onSwitchToRegister={setAuthState} onModalOpen={setIsModalOpen} />
          </>
        )}
      </Modal>
    </>
  );
};

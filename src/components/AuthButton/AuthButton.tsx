import { useGetMeQuery, useLogoutMutation } from '@/api/auth';
import { useNavigate } from 'react-router-dom';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';
import { useDispatch } from 'react-redux';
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
  const [logout, state] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const titleValue = authState === 'register' ? 'Зарегистрироваться' : 'Авторизация';

  if (isLoading) {
    return <Skeleton width="60px" height="24px" radius="4px" />;
  }

  if (user)
    return (
      <>
        <button
          className={styles.button}
          disabled={state.isLoading}
          onClick={async () => {
            const result = await logout();
            if (!result.error) {
              dispatch(baseApi.util.resetApiState());
              navigate('/vacancies');
            }
          }}
        >
          Выйти
        </button>
        {state.isError && <span role="alert">Ошибка выхода</span>}
      </>
    );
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

      <Modal
        className={styles.modalContainer}
        isOpen={isOpen}
        onClose={() => setIsModalOpen(false)}
        title={titleValue}
        size="sm"
      >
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
            <p>Демо-вход · пароль demo123</p>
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

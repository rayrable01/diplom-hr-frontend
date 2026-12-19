import { useGetMeQuery } from '@/api/auth';
import LogoutButton from '@/components/LogoutButton/LogoutButton';
import type { FC } from 'react';
import { useState } from 'react';
import { Skeleton } from '@/ui/Skeleton/Skeleton';
import Modal from '@/ui/Modal/Modal';
import styles from './AuthButton.module.css';
import AuthForm from '@/layout/Authentication/AuthForm';

interface AuthButtonProps {
  isLoading?: boolean;
}

export const AuthButton: FC<AuthButtonProps> = ({ isLoading }) => {
  const [isOpen, setIsModalOpen] = useState(false);
  const { data: user } = useGetMeQuery();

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
          setIsModalOpen(true);
        }}
      >
        Войти
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsModalOpen(false)} title="Аккаунт" size="sm">
        <AuthForm onLogin={() => setIsModalOpen(false)} />
      </Modal>
    </>
  );
};

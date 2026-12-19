import { useState } from 'react';
import { isFastApi } from '@/api/serviceApi/apiRouter';
import { useGetConfigQuery } from '@/api/serviceApi/config';
import LoginTemplate from './LoginTemplate/LoginTemplate';
import RegisterTemplate from './RegisterTemplate/RegisterTemplate';

export default function AuthForm({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<'auth' | 'register'>('auth');
  const [registered, setRegistered] = useState(false);
  const { data: config } = useGetConfigQuery();
  if (mode === 'register')
    return (
      <RegisterTemplate
        allowHr={!isFastApi || !!config?.features.hrSelfRegistration}
        onSwitchToLogin={setMode}
        onModalOpen={() => {
          setRegistered(true);
          setMode('auth');
        }}
      />
    );
  return (
    <>
      {registered && <p role="status">Аккаунт создан. Войдите с указанными данными.</p>}
      {!isFastApi && (
        <details>
          <summary>Демо-аккаунты</summary>
          <p>
            Соискатель · candidate@example.com
            <br />
            HR · hr@example.com
            <br />
            Пароль для входа · demo123
          </p>
        </details>
      )}
      <LoginTemplate onSwitchToRegister={setMode} onModalOpen={onLogin} />
    </>
  );
}

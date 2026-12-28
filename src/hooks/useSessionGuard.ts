import type { SyntheticEvent } from 'react';
import { useStore } from 'react-redux';
import { authApi, useGetMeQuery } from '@/api/auth';
import type { RootState } from '@/store';

const selectSession = authApi.endpoints.getMe.select();

export const useSessionGuard = () => {
  const store = useStore<RootState>();
  const session = useGetMeQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const user = session.currentData;

  const guardSessionAction = (event: SyntheticEvent) => {
    // Фокус может запустить проверку до того, как React обновит открытую форму.
    const current = selectSession(store.getState());
    const sameAccount = current.data?.id === user?.id && current.data?.role === user?.role;

    if (current.isSuccess && sameAccount) return;

    event.preventDefault();
    event.stopPropagation();
  };

  return { session, user, guardSessionAction };
};

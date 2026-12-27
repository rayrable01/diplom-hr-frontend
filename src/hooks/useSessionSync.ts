import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { authApi, replaceSession } from '@/api/auth';
import type { AppDispatch } from '@/store';
import type { User } from '@/types/auth';

const sessionChanged = 'session-changed';

export const useSessionSync = () => {
  const dispatch = useDispatch<AppDispatch>();
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const sessionChannel = new BroadcastChannel('hr-session');

    sessionChannel.onmessage = (event) => {
      if (event.data !== sessionChanged) return;

      // В другой вкладке заново запрашиваем getMe по текущей cookie.
      dispatch(authApi.util.resetApiState());
    };
    channel.current = sessionChannel;

    return () => {
      sessionChannel.close();
      channel.current = null;
    };
  }, [dispatch]);

  return (account: User | null) => {
    dispatch(replaceSession(account));
    channel.current?.postMessage(sessionChanged);
  };
};

import { Activity } from 'react';
import { Server, Wifi } from 'lucide-react';
import { useSessionGuard } from './hooks/useSessionGuard';
import { useCheckHealthQuery } from './api/serviceApi/health';
import { useGetConfigQuery } from './api/serviceApi/config';
import { Header } from './layout/Header/Header';
import { ConfidentialModal } from './layout/ConfidentialModal/ConfidentialModal';
import { routes } from './routes/routes';
import { AppRoutes } from './routes/AppRoutes';
import { NetworkStatus } from './ui/NetworkStatus/NetworkStatus';
import { PageSkeleton } from './ui/Skeleton/PageSkeleton';
import { QueryState } from './ui/Workspace/QueryState';
import './App.css';

export const App = () => {
  const { session, user, guardSessionAction } = useSessionGuard();
  const { isError: healthFailed } = useCheckHealthQuery(undefined, { pollingInterval: 5000 });
  const { isLoading: isConfigLoading } = useGetConfigQuery();

  const globalLoading = session.isLoading || session.isError || isConfigLoading;
  const navigationRoutes = routes.filter((route) =>
    user ? route.role === user.role : route.isPublic,
  );

  return (
    <>
      <div
        aria-busy={session.isFetching}
        inert={session.isFetching && !!user}
        onClickCapture={guardSessionAction}
        onSubmitCapture={guardSessionAction}
      >
        <Header navigationRoutes={navigationRoutes} isLoading={globalLoading} />
        <main>
          <Activity mode={session.isError ? 'hidden' : 'visible'}>
            {user === undefined ? <PageSkeleton /> : <AppRoutes key={user?.id ?? 'guest'} />}
          </Activity>
        </main>
      </div>

      {session.isError ? <QueryState retry={session.refetch} /> : null}
      <NetworkStatus errorMessage="Ошибка подключения. Проверьте статус сети!" errorIcon={Wifi} />
      {healthFailed ? (
        <NetworkStatus
          errorMessage="Проблемы сервера. Попробуйте позже! :("
          errorIcon={Server}
          customError
        />
      ) : null}
      <ConfidentialModal />
    </>
  );
};

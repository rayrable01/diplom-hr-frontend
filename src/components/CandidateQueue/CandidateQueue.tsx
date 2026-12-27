import { lazy, Suspense } from 'react';
import { useVacancyQueue } from '@/hooks/useVacancyQueue';
import type { Vacancy } from '@/types/vacancies';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';
import { CandidateList } from './CandidateList';
import { EvaluationStatus } from './EvaluationStatus';

const HiringAnalytics = lazy(() =>
  import('@/components/HiringAnalytics/HiringAnalytics').then(({ HiringAnalytics }) => ({
    default: HiringAnalytics,
  })),
);

interface Props {
  vacancy: Vacancy;
  view: 'incoming' | 'ranking' | 'analytics';
}

export const CandidateQueue = ({ vacancy, view }: Props) => {
  const queueState = useVacancyQueue(vacancy.id);

  const { queue, ranking, enabled, unavailable, failed, retry } = queueState;
  const applications = queue.currentData;

  if (!applications) {
    return <QueryState retry={queue.isError ? queue.refetch : undefined} />;
  }

  return (
    <>
      {queue.isError ? <QueryState retry={queue.refetch} /> : null}

      {failed ? (
        <div role="alert">
          Оценки временно недоступны. Резюме можно просматривать.{' '}
          <button className={ui.link} onClick={retry}>
            Повторить
          </button>
        </div>
      ) : null}

      {enabled ? <EvaluationStatus vacancyId={vacancy.id} ranking={ranking} /> : null}

      {view === 'analytics' ? (
        <Suspense fallback={<QueryState />}>
          <HiringAnalytics items={applications} ranking={ranking} unavailable={unavailable} />
        </Suspense>
      ) : (
        <CandidateList
          vacancy={vacancy}
          view={view}
          applications={applications}
          queueState={queueState}
        />
      )}
    </>
  );
};

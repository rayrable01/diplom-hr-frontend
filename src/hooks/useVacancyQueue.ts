import { useEffect } from 'react';
import {
  useGetProgressQueryState,
  useGetQueueQuery,
  useGetProgressQuery,
  useGetRankingQuery,
} from '@/api/applications';
import { useGetConfigQuery } from '@/api/serviceApi/config';

export const useVacancyQueue = (id: string) => {
  const { data: config } = useGetConfigQuery();

  const enabled = config?.features.aiScoring === true;

  const queue = useGetQueueQuery(id, {
    refetchOnMountOrArgChange: true,
    pollingInterval: enabled ? 0 : 10000,
  });

  const { running } = useGetProgressQueryState(id, {
    skip: !enabled,
    selectFromResult: ({ currentData }) => ({ running: currentData?.job?.state === 'running' }),
  });

  const progress = useGetProgressQuery(id, {
    skip: !enabled,
    refetchOnMountOrArgChange: true,
    pollingInterval: running ? 500 : 5000,
    skipPollingIfUnfocused: true,
    refetchOnFocus: true,
    selectFromResult: ({ currentData, isError, isSuccess }) => ({
      count: currentData?.count,
      version: currentData?.version ?? 0,
      isError,
      isSuccess,
    }),
  });

  const { count, version } = progress;

  const ranking = useGetRankingQuery({ id, version }, { skip: !enabled || !version });

  const mismatched = ranking.currentData !== undefined && ranking.currentData.version !== version;
  const rankingFailed = ranking.isError || mismatched;
  const { refetch } = queue;
  const loadedCount = queue.currentData?.length;

  useEffect(() => {
    if (count !== undefined && loadedCount !== undefined && count !== loadedCount) void refetch();
  }, [count, loadedCount, refetch]);

  const unavailable = !enabled || !progress.isSuccess || rankingFailed || ranking.isFetching;

  return {
    queue,
    count: count ?? loadedCount ?? 0,
    enabled,
    running,
    ranking: unavailable ? undefined : ranking.currentData,
    unavailable,
    canStart: !unavailable && !running && !!loadedCount,
    failed: progress.isError || rankingFailed,
    retry: () => {
      if (progress.isError) void progress.refetch();
      if (rankingFailed) void ranking.refetch();
    },
  };
};

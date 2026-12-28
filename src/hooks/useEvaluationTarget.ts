import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useEvaluationTarget = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [applicationId, setApplicationId] = useState<number>();

  const isBatch = searchParams.get('evaluate') === 'all';
  const evaluationTarget = isBatch ? 'all' : applicationId;

  const openBatchEvaluation = () => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set('evaluate', 'all');
    setSearchParams(nextParams, { replace: true });
    setApplicationId(undefined);
  };

  const closeEvaluation = () => {
    setApplicationId(undefined);

    if (!isBatch) return;

    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete('evaluate');
    setSearchParams(nextParams, { replace: true });
  };

  return {
    evaluationTarget,
    openBatchEvaluation,
    openIndividualEvaluation: setApplicationId,
    closeEvaluation,
  } as const;
};

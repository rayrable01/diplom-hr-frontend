import { isFastApi } from '@/api/serviceApi/apiRouter';
import { useState, type FC } from 'react';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { useRankMutation } from '@/api/scoring';
import WeightsForm from '@/components/WeightsForm/WeightsForm';
import Modal from '@/ui/Modal/Modal';
import controls from '@/ui/shared/controls.module.css';
import styles from './ScoringActions.module.css';

interface ScoringActionsProps {
  vacancyId: string;
  weights: number[];
  disabled: boolean;
  onRanked: () => void;
}

export const ScoringActions: FC<ScoringActionsProps> = ({
  vacancyId,
  weights,
  disabled,
  onRanked,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [rank, { isLoading, isError, reset }] = useRankMutation();

  const handleRank = async (values: number[]) => {
    const result = await rank({ id: vacancyId, weights: values });
    if (result.error) return;
    setIsOpen(false);
    onRanked();
  };

  return (
    <>
      <div className={styles.actions}>
        {!isFastApi && (
          <button
            type="button"
            className={controls.secondary}
            disabled={isLoading || disabled}
            onClick={() => {
              reset();
              setIsOpen(true);
            }}
          >
            <SlidersHorizontal size={16} />
            Критерии и веса
          </button>
        )}
        <button
          type="button"
          className={controls.action}
          disabled={isLoading || disabled}
          onClick={() => handleRank(weights)}
        >
          <Sparkles size={16} />
          Оценить отклики
        </button>
      </div>
      {isError && !isOpen && <span role="alert">Не удалось получить оценки</span>}
      <Modal isOpen={isOpen} title="Критерии и веса" size="lg" onClose={() => setIsOpen(false)}>
        <WeightsForm
          initialWeights={weights}
          isLoading={isLoading}
          isError={isError}
          onSubmit={handleRank}
        />
      </Modal>
    </>
  );
};

export default ScoringActions;

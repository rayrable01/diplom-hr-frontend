import { type FC, useState } from 'react';
import { criteria, defaultWeights, weightsSchema } from '@/types/scoring';
import ScoringCriterion from '@/components/ScoringCriterion/ScoringCriterion';
import layout from '@/ui/shared/layout.module.css';
import controls from '@/ui/shared/controls.module.css';

interface WeightsFormProps {
  initialWeights: number[];
  isLoading: boolean;
  isError: boolean;
  onSubmit: (weights: number[]) => void;
}

export const WeightsForm: FC<WeightsFormProps> = ({
  initialWeights,
  isLoading,
  isError,
  onSubmit,
}) => {
  const [weights, setWeights] = useState(initialWeights);
  const total = weights.reduce((sum, value) => sum + value, 0);
  const canSubmit = !isLoading && weightsSchema.safeParse(weights).success;

  return (
    <form
      className={layout.stack}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit(weights);
      }}
    >
      {criteria.map((criterion, index) => (
        <ScoringCriterion
          key={criterion}
          index={index}
          weight={weights[index]}
          onChange={(weight) => setWeights(weights.with(index, weight))}
        />
      ))}
      <div className={layout.row}>
        <b>Сумма весов · {total} из 100%</b>
        <button type="button" className={controls.link} onClick={() => setWeights(defaultWeights)}>
          Сбросить
        </button>
      </div>
      {isError && <span role="alert">Не удалось пересчитать оценки</span>}
      <button type="submit" className={controls.action} disabled={!canSubmit}>
        Пересчитать рейтинг
      </button>
    </form>
  );
};

export default WeightsForm;

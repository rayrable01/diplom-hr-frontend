import { criteria, type Criterion } from '@/types/scoring';
import styles from './EvaluationDialog.module.css';

interface Props {
  code: Criterion;
  value: number;
  change: (pageNumber: number) => void;
}

export const WeightField = ({ code, value, change }: Props) => {
  return (
    <label className={styles.part}>
      {criteria[code]}
      <input
        aria-label={criteria[code]}
        required
        type="number"
        min={0}
        max={100}
        value={Number.isNaN(value) ? '' : value}
        onChange={(event) => change(event.currentTarget.valueAsNumber)}
      />
      %
    </label>
  );
};

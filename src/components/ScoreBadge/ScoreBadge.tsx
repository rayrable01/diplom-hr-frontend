import type { FC } from 'react';
import { SHORTLIST_THRESHOLD } from '@/types/scoring';
import styles from './ScoreBadge.module.css';

interface ScoreBadgeProps {
  value?: number;
  total?: boolean;
}

export const ScoreBadge: FC<ScoreBadgeProps> = ({ value, total }) => {
  if (total) return <b className={styles.total}>{value?.toFixed(1) ?? '—'}</b>;
  if (value === undefined) return <>—</>;
  const tone =
    value >= SHORTLIST_THRESHOLD / 10 ? styles.good : value >= 5 ? styles.mid : styles.low;
  return <b className={tone}>{value.toFixed(1)}</b>;
};

export default ScoreBadge;

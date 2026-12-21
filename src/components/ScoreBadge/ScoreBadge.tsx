import type { FC } from 'react';
import { SHORTLIST_THRESHOLD } from '@/types/scoring';
import styles from './ScoreBadge.module.css';

interface ScoreBadgeProps {
  value?: number;
  total?: boolean;
}

export const ScoreBadge: FC<ScoreBadgeProps> = ({ value, total }) => {
  const formatted = value?.toLocaleString('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 3,
  });
  if (total) return <b className={styles.total}>{formatted ?? '—'}</b>;
  if (value === undefined) return <>—</>;
  const tone =
    value >= SHORTLIST_THRESHOLD / 10 ? styles.good : value >= 5 ? styles.mid : styles.low;
  return <b className={tone}>{formatted}</b>;
};

export default ScoreBadge;

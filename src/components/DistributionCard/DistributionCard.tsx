import type { FC } from 'react';
import Panel from '@/ui/Panel/Panel';
import layout from '@/ui/shared/layout.module.css';

interface DistributionCardProps {
  title: string;
  entries: { label: string; count: number }[];
  total: number;
}

export const DistributionCard: FC<DistributionCardProps> = ({ title, entries, total }) => (
  <Panel>
    <h2>{title}</h2>
    {entries.map(({ label, count }) => (
      <div key={label}>
        <div className={layout.row}>
          {label}
          <b>{count}</b>
        </div>
        <progress aria-label={label} value={count} max={total || 1} />
      </div>
    ))}
  </Panel>
);

export default DistributionCard;

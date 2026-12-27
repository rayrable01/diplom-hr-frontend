import { number } from '@/utils/display';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './HiringAnalytics.module.css';

interface Props {
  name: string;
  value: number;
  total: number;
}

export const Bar = ({ name, value, total }: Props) => {
  return (
    <div>
      <div className={ui.row}>
        <span>{name}</span>
        <b>
          {number(value)} · {number((value * 100) / total)}%
        </b>
      </div>
      <progress className={styles.bar} aria-label={name} value={value} max={total} />
    </div>
  );
};

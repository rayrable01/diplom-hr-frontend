import { Chip } from './Chip';
import styles from './Workspace.module.css';

export const Chips = ({ items }: { items: string[] }) => {
  return (
    <div className={styles.chips}>
      {items.map((item) => (
        <Chip key={item} label={item} />
      ))}
    </div>
  );
};

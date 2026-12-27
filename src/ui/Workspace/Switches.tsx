import { SwitchItem } from './SwitchItem';
import styles from './Workspace.module.css';

interface Props<T extends string> {
  value: T;
  options: readonly (readonly [T, string, number?])[];
  onChange: (value: T) => void;
  label: string;
}

export const Switches = <T extends string>({ value, options, onChange, label }: Props<T>) => {
  return (
    <div role="group" aria-label={label} className={styles.tabs}>
      {options.map(([key, title, count]) => (
        <SwitchItem
          key={key}
          title={title}
          count={count}
          selected={key === value}
          onSelect={() => onChange(key)}
        />
      ))}
    </div>
  );
};

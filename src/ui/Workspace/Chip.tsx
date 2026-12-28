import styles from './Workspace.module.css';

interface Props {
  label: string;
}

export const Chip = ({ label }: Props) => {
  return <span className={styles.chip}>{label}</span>;
};

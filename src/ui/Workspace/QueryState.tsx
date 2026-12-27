import styles from './Workspace.module.css';

interface Props {
  retry?: () => void;
}

export const QueryState = ({ retry }: Props) => {
  return retry ? (
    <div className={styles.empty} role="alert">
      Не удалось загрузить данные.{' '}
      <button className={styles.link} onClick={retry}>
        Повторить
      </button>
    </div>
  ) : (
    <div role="status" className={styles.muted}>
      Загрузка…
    </div>
  );
};

import styles from './VacanciesHeader.module.css';

export default function VacanciesHeader() {
  return (
    <div className={styles.hero}>
      <h1>Вакансии</h1>
      <p>Выберите позицию по навыкам и опыту.</p>
      <div className={styles.print} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

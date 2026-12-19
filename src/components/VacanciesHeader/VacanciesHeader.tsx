import { isFastApi } from '@/api/serviceApi/apiRouter';
import styles from './VacanciesHeader.module.css';

export const VacanciesHeader = () => {
  return (
    <div className={styles.headerContainer}>
      <div className={styles.titleSection}>
        <h1 className={styles.mainTitle}>Вакансии</h1>
        <p className={styles.subtitle}>
          {isFastApi
            ? 'Выберите вакансию и отправьте резюме.'
            : 'Выберите вакансию и отправьте резюме с ответами на вопросы.'}
        </p>
      </div>
    </div>
  );
};

export default VacanciesHeader;

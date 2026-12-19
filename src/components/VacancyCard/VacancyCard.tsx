import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { formatSalaryRange } from '@/utils/hiring';
import { ArrowUpRight } from 'lucide-react';
import styles from './VacancyCard.module.css';
import type { Vacancy } from '@/types/vacancies';

export interface VacancyCardProps {
  vacancyData: Vacancy;
  applied: boolean;
  onApply: (vacancy: Vacancy) => void;
}

export const VacancyCard: FC<VacancyCardProps> = ({ vacancyData, applied, onApply }) => {
  const firstLetter = vacancyData.company[0];

  return (
    <article className={styles.card}>
      <div className={styles.logo} aria-hidden="true">
        {firstLetter}
      </div>

      {/* Основная информация */}
      <div className={styles.mainInfo}>
        <h3 className={styles.title}>{vacancyData.title}</h3>

        <div className={styles.companyRow}>
          <span>{vacancyData.company}</span>
        </div>

        <div className={styles.metaRow}>
          <span>
            {vacancyData.requiredExperienceInYears
              ? 'Опыт от ' + vacancyData.requiredExperienceInYears + ' г.'
              : 'Без опыта'}
          </span>
        </div>

        <details>
          <summary>Описание вакансии</summary>
          <p>{vacancyData.description}</p>
        </details>
        <div className={styles.tagsRow}>
          {vacancyData.requiredSkills.map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Колонка действий и зарплаты */}
      <div className={styles.actionsColumn}>
        <div className={styles.actionsTopRow}>
          <span className={styles.salary}>
            {formatSalaryRange(vacancyData.salaryMin, vacancyData.salaryMax)}
          </span>
          {applied ? (
            <Link to="/applications">Отклик отправлен</Link>
          ) : (
            <button
              type="button"
              className={styles.applyButton}
              onClick={() => onApply(vacancyData)}
            >
              Откликнуться <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default VacancyCard;

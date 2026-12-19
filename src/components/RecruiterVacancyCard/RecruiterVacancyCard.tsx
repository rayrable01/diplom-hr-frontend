import layout from '@/ui/shared/layout.module.css';
import type { FC } from 'react';
import { Archive, ArrowRight, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useArchiveMutation } from '@/api/vacancies';
import { formatSalary } from '@/utils/hiring';
import type { Vacancy } from '@/types/vacancies';
import Panel from '@/ui/Panel/Panel';
import controls from '@/ui/shared/controls.module.css';
import styles from './RecruiterVacancyCard.module.css';

interface RecruiterVacancyCardProps {
  vacancy: Vacancy;
}

export const RecruiterVacancyCard: FC<RecruiterVacancyCardProps> = ({ vacancy }) => {
  const { id, title, company, status, salaryMin, salaryMax, requiredSkills } = vacancy;
  const [archive, { isError, isLoading }] = useArchiveMutation();
  const isActive = status === 'ACTIVE';

  const handleArchive = () => {
    if (window.confirm(`Закрыть приём откликов на «${title}»?`)) archive(id);
  };

  return (
    <Panel as="article">
      <div className={layout.row}>
        <h2>{title}</h2>
        <span className={controls.badge}>{isActive ? 'Опубликована' : 'В архиве'}</span>
      </div>
      <p>
        {company} · {formatSalary(salaryMin)} – {formatSalary(salaryMax)}
      </p>
      <p>{requiredSkills.join(' · ')}</p>
      <div className={styles.actions}>
        <Link className={controls.secondary} to={`/recruiter/applications?vacancy=${id}`}>
          <Users size={16} />
          Отклики {vacancy.applicationsCount}
        </Link>
        <Link className={controls.action} to={`/recruiter/candidates?vacancy=${id}`}>
          Рейтинг кандидатов
          <ArrowRight size={16} />
        </Link>
        {isActive && (
          <button
            className={controls.secondary}
            type="button"
            disabled={isLoading}
            onClick={handleArchive}
          >
            <Archive size={16} />В архив
          </button>
        )}
      </div>
      {isError && <span role="alert">Не удалось закрыть вакансию</span>}
    </Panel>
  );
};

export default RecruiterVacancyCard;

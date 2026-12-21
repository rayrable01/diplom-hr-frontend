import type { FC } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, Users, Inbox, ChartColumn } from 'lucide-react';
import type { Vacancy } from '@/types/vacancies';
import SkillList from '@/components/SkillList/SkillList';
import controls from '@/ui/shared/controls.module.css';
import styles from './VacancySidebar.module.css';

interface VacancySidebarProps {
  vacancy: Vacancy;
}

export const VacancySidebar: FC<VacancySidebarProps> = ({ vacancy }) => {
  const query = `?vacancy=${vacancy.id}`;
  return (
    <aside className={styles.sidebar}>
      <Link to="/recruiter/vacancies">
        <ArrowLeft size={16} />
        Мои вакансии
      </Link>
      <h3>{vacancy.title}</h3>
      <small>{vacancy.company}</small>
      <span className={controls.badge}>{vacancy.status === 'ACTIVE' ? 'Активна' : 'В архиве'}</span>
      <nav>
        <NavLink to={'/recruiter/candidates' + query}>
          <Users size={17} />
          Кандидаты
        </NavLink>
        <NavLink to={'/recruiter/applications' + query}>
          <Inbox size={17} />
          Отклики
        </NavLink>
        <NavLink to={'/recruiter/analytic' + query}>
          <ChartColumn size={17} />
          Аналитика
        </NavLink>
      </nav>
      <h4>Требования</h4>
      <p>Опыт от {vacancy.requiredExperienceInYears} г.</p>
      <SkillList skills={vacancy.requiredSkills} />
    </aside>
  );
};

export default VacancySidebar;

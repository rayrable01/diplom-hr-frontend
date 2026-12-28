import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Check, Building2 } from 'lucide-react';
import { useGetMeQuery } from '@/api/auth';
import { useSetFavoriteMutation } from '@/api/applications';
import type { Vacancy } from '@/types/vacancies';
import { date, salary, experience } from '@/utils/display';
import { ApplyDialog } from '@/components/ApplyDialog/ApplyDialog';
import { Chips } from '@/ui/Workspace/Chips';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './VacancyCard.module.css';

interface Props {
  vacancyData: Vacancy;
  applied: boolean;
  saved: boolean;
}

export const VacancyCard = ({ vacancyData: vacancy, applied, saved }: Props) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const { data: user } = useGetMeQuery();
  const [setFavorite, favoriteState] = useSetFavoriteMutation();

  return (
    <li className={styles.card}>
      <div className={ui.stack}>
        <div className={styles.header}>
          <div>
            <button
              className={styles.title}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {vacancy.title}
            </button>
            <h3 className={styles.salary}>{salary(vacancy.salaryMin, vacancy.salaryMax)}</h3>
          </div>

          {user?.role === 'candidate' ? (
            <button
              className={styles.favorite}
              disabled={favoriteState.isLoading}
              onClick={() => setFavorite({ id: vacancy.id, saved: !saved })}
              aria-pressed={saved}
              aria-label={saved ? 'Убрать из избранного' : 'Добавить в избранное'}
            >
              <Heart size={23} fill={saved ? 'currentColor' : 'none'} />
            </button>
          ) : null}
        </div>

        <div className={ui.actions}>
          <span className={ui.chip}>
            {vacancy.requiredExperienceInYears
              ? experience(vacancy.requiredExperienceInYears)
              : 'Без опыта'}
          </span>
          <span className={ui.chip}>{vacancy.format}</span>
        </div>

        <div>
          <span className={styles.company}>
            <Building2 size={17} />
            {vacancy.company}
          </span>
          <span className={ui.sub}>{vacancy.city}</span>
        </div>

        {expanded ? (
          <>
            <p className={ui.text}>{vacancy.description}</p>
            <Chips items={vacancy.requiredSkills} />
          </>
        ) : null}
        {favoriteState.isError ? <span role="alert">Не удалось обновить избранное</span> : null}
        <div className={ui.row}>
          <div className={ui.actions}>
            {!user ? (
              <span className={ui.muted}>Войдите, чтобы откликнуться</span>
            ) : user.role !== 'candidate' ? null : applied ? (
              <Link className={ui.secondary} to="/applications">
                <Check size={17} />
                Вы откликнулись
              </Link>
            ) : (
              <button className={ui.primary} onClick={() => setOpen(true)}>
                Откликнуться
              </button>
            )}
            <button
              className={ui.link}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Свернуть' : 'Подробнее'}
            </button>
          </div>
          <span className={ui.muted}>{date(vacancy.createdAt)}</span>
        </div>
      </div>

      {open ? <ApplyDialog vacancy={vacancy} close={() => setOpen(false)} /> : null}
    </li>
  );
};

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Archive, ChartColumn } from 'lucide-react';
import { useSaveVacancyMutation } from '@/api/vacancies';
import type { Vacancy } from '@/types/vacancies';
import { date, salary, number } from '@/utils/display';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './RecruiterVacancyCard.module.css';
import { Chips } from '@/ui/Workspace/Chips';

const labels = { active: 'Активна', draft: 'Черновик', archived: 'В архиве' };

interface Props {
  item: Vacancy;
  edit: () => void;
}

export const RecruiterVacancyCard = ({ item, edit }: Props) => {
  const [saveVacancy, saveState] = useSaveVacancyMutation();

  const [confirmArchive, setConfirmArchive] = useState(false);

  const vacancyQuery = `?vacancy=${item.id}`;
  const active = item.status === 'active';

  const handleArchive = async () => {
    const result = await saveVacancy({ id: item.id, changes: { status: 'archived' } });

    if ('data' in result) setConfirmArchive(false);
  };

  return (
    <article className={ui.panel}>
      <div className={ui.stack}>
        <div className={ui.row}>
          <span className={active ? ui.success : ui.muted}>
            {labels[item.status]} · {date(item.createdAt)}
          </span>
          <button className={ui.link} disabled={saveState.isLoading} onClick={edit}>
            <Pencil size={15} />
            Редактировать
          </button>
        </div>

        <div className={ui.row}>
          <div>
            <h2>{item.title}</h2>
            <span className={ui.sub}>
              {item.city} · {item.format} · {salary(item.salaryMin, item.salaryMax)}
            </span>
          </div>

          {item.status !== 'draft' ? (
            <Link className={styles.count} to={`/recruiter/applications${vacancyQuery}`}>
              Отклики <b>{number(item.applicationsCount ?? 0)}</b>
            </Link>
          ) : null}
        </div>
        <Chips items={item.requiredSkills} />
        <div className={ui.row}>
          <div className={ui.actions}>
            {item.status !== 'draft' ? (
              <>
                <Link className={ui.primary} to={`/recruiter/applications${vacancyQuery}`}>
                  К откликам
                </Link>
                {item.applicationsCount ? (
                  <Link
                    className={ui.secondary}
                    to={`/recruiter/applications${vacancyQuery}&evaluate=all`}
                  >
                    Оценить все отклики
                  </Link>
                ) : null}
                <Link className={ui.secondary} to={`/recruiter/candidates${vacancyQuery}`}>
                  Рейтинг
                </Link>
                <Link className={ui.link} to={`/recruiter/analytic${vacancyQuery}`}>
                  <ChartColumn size={17} />
                  Аналитика
                </Link>
              </>
            ) : null}
          </div>

          {confirmArchive ? (
            <div className={ui.actions}>
              <span>Снять с публикации?</span>
              <button className={ui.danger} disabled={saveState.isLoading} onClick={handleArchive}>
                В архив
              </button>
              <button className={ui.link} onClick={() => setConfirmArchive(false)}>
                Отмена
              </button>
            </div>
          ) : active ? (
            <button className={ui.secondary} onClick={() => setConfirmArchive(true)}>
              <Archive size={16} />В архив
            </button>
          ) : (
            <button
              className={ui.primary}
              disabled={saveState.isLoading}
              onClick={() => saveVacancy({ id: item.id, changes: { status: 'active' } })}
            >
              Опубликовать
            </button>
          )}
        </div>

        {saveState.isError ? <div role="alert">Не удалось обновить вакансию</div> : null}
      </div>
    </article>
  );
};

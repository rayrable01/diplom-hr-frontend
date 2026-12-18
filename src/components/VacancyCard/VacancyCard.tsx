import { questions } from '@/types/applications';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useGetMeQuery } from '@/api/auth';
import { useApplicationsQuery, useResumeQuery, useApplyMutation } from '@/api/hiring';
import Modal from '@/ui/Modal/Modal';
import { money } from '@/utils/hiring';
import formStyles from '@/layout/Hiring.module.css';
import { useState, type FC } from 'react';
import { CheckIcon } from 'lucide-react';
import styles from './VacancyCard.module.css';
import type { Vacancy } from '@/types/vacancies';

export interface VacancyCardProps {
  vacancyData: Vacancy;
}

export const VacancyCard: FC<VacancyCardProps> = ({ vacancyData }) => {
  const [open, setOpen] = useState(false);
  const { data: user } = useGetMeQuery();
  const { data: applications } = useApplicationsQuery('my', { skip: !user });
  const applied = applications?.some((a) => String(a.vacancyId) === vacancyData.id);
  const firstLetter = vacancyData.company[0];

  return (
    <article className={styles.card}>
      <div
        className={styles.logo}

        aria-hidden="true"
      >
        {firstLetter}
      </div>

      {/* Основная информация */}
      <div className={styles.mainInfo}>
        <h3 className={styles.title}>{vacancyData.title}</h3>

        <div className={styles.companyRow}>
          <span>{vacancyData.company}</span>
          <CheckIcon size={15} />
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
            {money(vacancyData.salaryMin)} – {money(vacancyData.salaryMax)}
          </span>
          {applied ? (
            <Link to="/applications">Отклик отправлен</Link>
          ) : (
            <button type="button" className={styles.applyButton} onClick={() => setOpen(true)}>
              Откликнуться
            </button>
          )}
          {open && (
            <Modal size="lg" isOpen onClose={() => setOpen(false)} title={vacancyData.title}>
              {user ? (
                <ApplyForm id={vacancyData.id} close={() => setOpen(false)} />
              ) : (
                <p>Войдите через кнопку «Войти» в шапке сайта, чтобы отправить отклик.</p>
              )}
            </Modal>
          )}
        </div>
      </div>
    </article>
  );
};

export default VacancyCard;

function ApplyForm({ id, close }: { id: string; close: () => void }) {
  const { data, isError } = useResumeQuery();
  const [apply, state] = useApplyMutation();
  const { register, handleSubmit } = useForm({
    defaultValues: { coverLetter: '', answers: questions.map(() => '') },
  });
  if (data === undefined) return <p>{isError ? 'Ошибка загрузки резюме' : 'Загрузка…'}</p>;
  if (!data) return <Link to="/my-resume">Сначала создайте резюме →</Link>;
  return (
    <form
      className={formStyles.form}
      onSubmit={handleSubmit(async (values) => {
        const result = await apply({ id, ...values });
        if (result.data) close();
      })}
    >
      <strong>{data.title}</strong>
      <span>{data.skills.join(' · ')}</span>
      <b>Анкета кандидата</b>
      <span>Вопросы необязательны. При демо-оценке учитывается доля заполненных ответов.</span>
      {questions.map((question, index) => (
        <label key={question}>
          {index + 1}. {question}
          <textarea {...register(`answers.${index}`)} />
        </label>
      ))}
      <label>
        Сопроводительное письмо
        <textarea {...register('coverLetter')} />
      </label>
      <button disabled={state.isLoading} className={formStyles.action}>
        Отправить отклик
      </button>
      {state.isError && (
        <span role="alert">Не удалось отправить отклик. Проверьте список откликов.</span>
      )}
    </form>
  );
}

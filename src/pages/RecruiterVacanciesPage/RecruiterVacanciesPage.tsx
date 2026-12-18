import { Plus, Users, Archive, ArrowRight } from 'lucide-react';
import { useApplicationsQuery } from '@/api/hiring';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Container from '@/ui/Container/Container';
import Modal from '@/ui/Modal/Modal';
import { useGetMeQuery } from '@/api/auth';
import { useGetVacanciesQuery } from '@/api/vacanices';
import { usePublishMutation, useArchiveMutation } from '@/api/hiring';
import { money, tags } from '@/utils/hiring';
import styles from '@/layout/Hiring.module.css';
function VacancyForm({ close }: { close: () => void }) {
  const [publish, state] = usePublishMutation();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      company: '',
      description: '',
      skills: '',
      salaryMin: 0,
      salaryMax: 0,
      experience: 0,
    },
  });
  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(async ({ skills, experience, ...values }) => {
        const result = await publish({
          ...values,
          requiredSkills: tags(skills),
          requiredExperienceYears: experience,
          status: 'ACTIVE',
        });
        if (!result.error) close();
      })}
    >
      <label>
        Должность
        <input required {...register('title')} />
      </label>
      <label>
        Компания
        <input required {...register('company')} />
      </label>
      <label>
        Описание
        <textarea required {...register('description')} />
      </label>
      <label>
        Навыки через запятую
        <input required pattern=".*[^,\s].*" {...register('skills')} />
      </label>
      <div className={styles.grid}>
        <label>
          Опыт, лет
          <input
            required
            type="number"
            step="0.5"
            min="0"
            {...register('experience', { valueAsNumber: true })}
          />
        </label>
        <label>
          Зарплата от, ₽
          <input
            required
            type="number"
            min="0"
            {...register('salaryMin', { valueAsNumber: true })}
          />
        </label>
        <label>
          До, ₽
          <input
            required
            type="number"
            min="0"
            {...register('salaryMax', {
              valueAsNumber: true,
              validate: (value) => value >= getValues('salaryMin'),
            })}
          />
        </label>
      </div>
      {errors.salaryMax && <span role="alert">Верхняя граница ниже минимальной зарплаты</span>}
      {state.isError && <span role="alert">Проверьте поля и повторите попытку</span>}
      <button className={styles.action} disabled={state.isLoading}>
        Опубликовать
      </button>
    </form>
  );
}
function VacancyLinks({ id }: { id: string }) {
  const { data } = useApplicationsQuery(id, { refetchOnMountOrArgChange: true });
  return (
    <div className={styles.row}>
      <Link className={styles.secondary} to={'/recruiter/applications?vacancy=' + id}>
        <Users size={16} />
        Отклики {data?.length}
      </Link>
      <Link className={styles.action} to={'/recruiter/candidates?vacancy=' + id}>
        Рейтинг кандидатов
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export default function RecruiterVacanciesPage() {
  const [open, setOpen] = useState(false);
  const { data: user } = useGetMeQuery();
  const { data, isError } = useGetVacanciesQuery({});
  const vacancies = data?.filter((v) => v.creatorId === String(user?.id));
  const [archive, state] = useArchiveMutation();
  return (
    <Container className={styles.page}>
      <div className={styles.row}>
        <h1>Мои вакансии</h1>
        <button className={styles.action} onClick={() => setOpen(true)}>
          <Plus size={17} />
          Создать вакансию
        </button>
      </div>
      {open && (
        <Modal isOpen title="Новая вакансия" size="lg" onClose={() => setOpen(false)}>
          <VacancyForm close={() => setOpen(false)} />
        </Modal>
      )}
      {!vacancies && (isError ? 'Ошибка загрузки' : 'Загрузка…')}
      {vacancies?.length === 0 && <p>Создайте первую вакансию для приёма откликов.</p>}
      {state.isError && <span role="alert">Не удалось закрыть вакансию</span>}
      {vacancies?.map((v) => (
        <article key={v.id} className={styles.card}>
          <div className={styles.row}>
            <h2>{v.title}</h2>
            <span className={styles.badge}>
              {v.status === 'ACTIVE' ? 'Опубликована' : 'В архиве'}
            </span>
          </div>
          <p>
            {v.company} · {money(v.salaryMin)} – {money(v.salaryMax)}
          </p>
          <p>{v.requiredSkills.join(' · ')}</p>
          <div className={styles.row}>
            <VacancyLinks id={v.id} />
            {v.status === 'ACTIVE' && (
              <button
                className={styles.secondary}
                disabled={state.isLoading}
                onClick={() => {
                  if (window.confirm('Закрыть приём откликов на «' + v.title + '»?')) archive(v.id);
                }}
              >
                <Archive size={16} />В архив
              </button>
            )}
          </div>
        </article>
      ))}
    </Container>
  );
}

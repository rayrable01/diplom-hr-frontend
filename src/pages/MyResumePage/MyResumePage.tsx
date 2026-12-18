import { useForm } from 'react-hook-form';
import Container from '@/ui/Container/Container';
import { useResumeQuery, useSaveResumeMutation } from '@/api/hiring';
import type { CandidateResumeResponse } from '@/types/candidateResume';
import { tags } from '@/utils/hiring';
import styles from '@/layout/Hiring.module.css';
import { Link } from 'react-router-dom';
function ResumeForm({ resume }: { resume: CandidateResumeResponse | null }) {
  const [save, state] = useSaveResumeMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    defaultValues: {
      title: resume?.title ?? '',
      skills: resume?.skills.join(', ') ?? '',
      experienceYears: resume?.experienceYears ?? 0,
      expectedSalary: String(resume?.expectedSalary ?? ''),
      education: resume?.education ?? '',
      about: resume?.about ?? '',
    },
  });
  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(async (values) => {
        const result = await save({
          ...values,
          expectedSalary: values.expectedSalary ? Number(values.expectedSalary) : null,
          skills: tags(values.skills),
        });
        if (result.data) reset(values);
      })}
    >
      <label>
        Желаемая должность
        <input required pattern=".*\S.*" maxLength={255} {...register('title')} />
      </label>
      <div className={styles.grid}>
        <label>
          Опыт, лет
          <input
            required
            type="number"
            step="0.5"
            min="0"
            {...register('experienceYears', { valueAsNumber: true })}
          />
        </label>
        <label>
          Зарплата, ₽<input type="number" min="0" {...register('expectedSalary')} />
        </label>
      </div>
      <label>
        Навыки через запятую
        <input required pattern=".*[^,\s].*" {...register('skills')} />
      </label>
      <label>
        Образование
        <input {...register('education')} />
      </label>
      <label>
        О себе и проектах
        <textarea {...register('about')} />
      </label>
      <div className={styles.row}>
        <button className={styles.action} disabled={state.isLoading}>
          Сохранить резюме
        </button>
        {state.isSuccess && !isDirty && <Link to="/vacancies">Сохранено · К вакансиям →</Link>}
      </div>
      {state.isError && <span role="alert">Не удалось сохранить резюме</span>}
    </form>
  );
}
export default function MyResumePage() {
  const { data, isError } = useResumeQuery();
  return (
    <Container className={styles.page}>
      <h1>Моё резюме</h1>
      <div className={styles.card}>
        {data !== undefined ? (
          <ResumeForm resume={data} />
        ) : isError ? (
          'Не удалось загрузить резюме'
        ) : (
          'Загрузка…'
        )}
      </div>
    </Container>
  );
}

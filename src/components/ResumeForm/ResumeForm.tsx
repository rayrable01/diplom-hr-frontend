import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useSaveResumeMutation } from '@/api/resumes';
import type { CandidateResumeResponse } from '@/types/candidateResume';
import { parseSkills } from '@/utils/hiring';
import styles from '@/ui/shared/form.module.css';
import controls from '@/ui/shared/controls.module.css';
import layout from '@/ui/shared/layout.module.css';

interface ResumeFormProps {
  resume: CandidateResumeResponse | null;
}

export const ResumeForm: FC<ResumeFormProps> = ({ resume }) => {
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
  const onSubmit = handleSubmit(async (values) => {
    const result = await save({
      ...values,
      expectedSalary: values.expectedSalary ? Number(values.expectedSalary) : null,
      skills: parseSkills(values.skills),
    });
    if (result.data) reset(values);
  });

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label>
        Желаемая должность
        <input required pattern=".*\S.*" maxLength={255} {...register('title')} />
      </label>
      <div className={layout.grid}>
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
      <div className={layout.row}>
        <button className={controls.action} disabled={state.isLoading}>
          Сохранить резюме
        </button>
        {state.isSuccess && !isDirty && <Link to="/vacancies">Сохранено · К вакансиям →</Link>}
      </div>
      {state.isError && <span role="alert">Не удалось сохранить резюме</span>}
    </form>
  );
};

export default ResumeForm;

import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { usePublishMutation } from '@/api/vacancies';
import { parseSkills } from '@/utils/hiring';
import styles from '@/ui/shared/form.module.css';
import controls from '@/ui/shared/controls.module.css';
import layout from '@/ui/shared/layout.module.css';

interface VacancyFormProps {
  onSuccess: () => void;
}

export const VacancyForm: FC<VacancyFormProps> = ({ onSuccess }) => {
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
  const onSubmit = handleSubmit(async ({ skills, experience, ...values }) => {
    const result = await publish({
      ...values,
      requiredSkills: parseSkills(skills),
      requiredExperienceYears: experience,
      status: 'ACTIVE',
    });
    if (!result.error) onSuccess();
  });

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label>
        Должность
        <input required {...register('title')} />
      </label>
      {!isFastApi && (
        <label>
          Компания
          <input required {...register('company')} />
        </label>
      )}
      <label>
        Описание
        <textarea required {...register('description')} />
      </label>
      <label>
        Навыки через запятую
        <input required pattern=".*[^,\s].*" {...register('skills')} />
      </label>
      <div className={layout.grid}>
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
      <button className={controls.action} disabled={state.isLoading}>
        Опубликовать
      </button>
    </form>
  );
};

export default VacancyForm;

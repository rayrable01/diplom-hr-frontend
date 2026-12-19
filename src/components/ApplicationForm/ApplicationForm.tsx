import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { questions } from '@/types/applications';
import { useResumeQuery } from '@/api/resumes';
import { useApplyMutation } from '@/api/applications';
import styles from '@/ui/shared/form.module.css';
import controls from '@/ui/shared/controls.module.css';

interface ApplicationFormProps {
  vacancyId: string;
  onSuccess: () => void;
}

export const ApplicationForm: FC<ApplicationFormProps> = ({ vacancyId, onSuccess }) => {
  const { data, isError } = useResumeQuery();
  const [apply, state] = useApplyMutation();
  const { register, handleSubmit } = useForm({
    defaultValues: { coverLetter: '', answers: questions.map(() => '') },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await apply({ id: vacancyId, ...values });
    if (result.data) onSuccess();
  });

  if (data === undefined) return <p>{isError ? 'Ошибка загрузки резюме' : 'Загрузка…'}</p>;
  if (!data) return <Link to="/my-resume">Сначала создайте резюме →</Link>;
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <strong>{data.title}</strong>
      <span>{data.skills.join(' · ')}</span>
      {!isFastApi && (
        <>
          <b>Анкета кандидата</b>
          <span>Вопросы необязательны. При демо-оценке учитывается доля заполненных ответов.</span>
          {questions.map((question, index) => (
            <label key={question}>
              {index + 1}. {question}
              <textarea {...register(`answers.${index}`)} />
            </label>
          ))}
        </>
      )}
      <label>
        Сопроводительное письмо
        <textarea {...register('coverLetter')} />
      </label>
      <button disabled={state.isLoading} className={controls.action}>
        Отправить отклик
      </button>
      {state.isError && (
        <span role="alert">Не удалось отправить отклик. Проверьте список откликов.</span>
      )}
    </form>
  );
};

export default ApplicationForm;

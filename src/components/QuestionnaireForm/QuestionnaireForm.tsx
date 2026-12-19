import type { QuestionSet } from '@/api/questions';
import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { useResumeQuery } from '@/api/resumes';
import { useApplyMutation } from '@/api/applications';
import styles from '@/ui/shared/form.module.css';
import controls from '@/ui/shared/controls.module.css';

interface FormProps extends QuestionSet {
  vacancyId: string;
  onSuccess: () => void;
}

const QuestionnaireForm: FC<FormProps> = ({
  vacancyId,
  onSuccess,
  questions,
  technicalQuestions,
}) => {
  const { data, isError } = useResumeQuery();
  const [apply, state] = useApplyMutation();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      coverLetter: '',
      answers: questions.map(() => ''),
      technicalAnswers: technicalQuestions.map(() => ''),
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    clearErrors('root');
    const general = values.answers.map((answer) => answer.trim());
    const technical = values.technicalAnswers.map((answer) => answer.trim());
    if (
      isFastApi &&
      [general, technical].some((group) => group.some(Boolean) && group.some((answer) => !answer))
    ) {
      setError('root', {
        message: 'Заполните все ответы в выбранном блоке или оставьте его пустым.',
      });
      return;
    }
    const result = await apply({
      id: vacancyId,
      coverLetter: values.coverLetter,
      answers: isFastApi && !general.some(Boolean) ? [] : general,
      ...(technical.some(Boolean) && { technicalAnswers: technical }),
    });
    if (result.data) onSuccess();
  });

  if (data === undefined) return <p>{isError ? 'Ошибка загрузки резюме' : 'Загрузка…'}</p>;
  if (!data) return <Link to="/my-resume">Сначала создайте резюме →</Link>;
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <strong>{data.title}</strong>
      <span>{data.skills.join(' · ')}</span>
      <b>Анкета кандидата</b>
      <span>
        {isFastApi
          ? 'Каждый блок вопросов можно целиком пропустить.'
          : 'Можно ответить на любые вопросы.'}
      </span>
      {questions.map((question, index) => (
        <label key={question}>
          {index + 1}. {question}
          <textarea maxLength={10000} {...register(`answers.${index}`)} />
        </label>
      ))}
      {technicalQuestions.length > 0 && (
        <details>
          <summary>Техническая анкета · React</summary>
          {technicalQuestions.map((question, index) => (
            <label key={question}>
              {question}
              <textarea maxLength={10000} {...register(`technicalAnswers.${index}`)} />
            </label>
          ))}
        </details>
      )}
      {errors.root && <p role="alert">{errors.root.message}</p>}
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

export default QuestionnaireForm;

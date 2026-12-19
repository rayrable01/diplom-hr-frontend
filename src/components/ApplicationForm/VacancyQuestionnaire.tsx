import { useQuestionsQuery } from '@/api/questions';
import QuestionnaireForm from '@/components/QuestionnaireForm/QuestionnaireForm';
import type { ApplicationFormProps } from './ApplicationForm';

export default function VacancyQuestionnaire(props: ApplicationFormProps) {
  const { currentData, isError, refetch } = useQuestionsQuery(props.vacancyId);
  if (isError)
    return (
      <p role="alert">
        Ошибка загрузки анкеты. <button onClick={refetch}>Повторить</button>
      </p>
    );
  if (!currentData) return <p role="status">Загружаем вопросы…</p>;
  return <QuestionnaireForm {...props} {...currentData} />;
}

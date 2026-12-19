import { isFastApi } from '@/api/serviceApi/apiRouter';
import { questions } from '@/types/applications';
import QuestionnaireForm from '@/components/QuestionnaireForm/QuestionnaireForm';
import VacancyQuestionnaire from './VacancyQuestionnaire';

export interface ApplicationFormProps {
  vacancyId: string;
  onSuccess: () => void;
}

export default function ApplicationForm(props: ApplicationFormProps) {
  return isFastApi ? (
    <VacancyQuestionnaire {...props} />
  ) : (
    <QuestionnaireForm {...props} questions={questions} technicalQuestions={[]} />
  );
}

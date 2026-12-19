import type { Application } from '@/types/applications';
import { questions } from '@/types/applications';
import Panel from '@/ui/Panel/Panel';

export default function CandidateAnswers({ application }: { application: Application }) {
  const groups = [
    { prompts: application.questions ?? questions, answers: application.answers },
    { prompts: application.technicalQuestions ?? [], answers: application.technicalAnswers ?? [] },
  ];
  return (
    <Panel>
      {groups.flatMap(({ prompts, answers }) =>
        prompts.map((question, index) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answers[index] || 'Без ответа'}</p>
          </div>
        )),
      )}
    </Panel>
  );
}

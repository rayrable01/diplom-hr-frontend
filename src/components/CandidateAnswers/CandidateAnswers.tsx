import type { FC } from 'react';
import { questions } from '@/types/applications';
import Panel from '@/ui/Panel/Panel';

interface CandidateAnswersProps {
  answers: string[];
}

export const CandidateAnswers: FC<CandidateAnswersProps> = ({ answers }) => (
  <Panel>
    {questions.map((question, index) => (
      <div key={question}>
        <h3>{question}</h3>
        <p>{answers[index] || 'Без ответа'}</p>
      </div>
    ))}
  </Panel>
);

export default CandidateAnswers;

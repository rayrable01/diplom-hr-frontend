import type { FC } from 'react';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import { criteria, type ApplicationScore } from '@/types/scoring';
import Panel from '@/ui/Panel/Panel';
import ScoringCriterion from '@/components/ScoringCriterion/ScoringCriterion';

interface ScoreOverviewProps {
  score?: ApplicationScore;
}

export const ScoreOverview: FC<ScoreOverviewProps> = ({ score }) => {
  if (!score) return <p>Оцените отклики в списке кандидатов.</p>;

  const { weights, points } = score;
  return (
    <Panel>
      {weights &&
        points &&
        criteria.map((criterion, index) => (
          <ScoringCriterion
            key={criterion}
            index={index}
            weight={weights[index]}
            points={points[index]}
          />
        ))}
      <h3>Обоснование оценки</h3>
      {score.skillsMatch.method === 'react_hybrid' && (
        <p>Оценка React-профиля и требований вакансии</p>
      )}
      {score.skillsMatch.requirementsScore != null && (
        <p>Соответствие требованиям · {score.skillsMatch.requirementsScore} из 100</p>
      )}
      {[...score.xaiPositiveFactors, ...score.xaiNegativeFactors].map((text) => (
        <p key={text}>{text}</p>
      ))}
      {!!score.skillsMatch.matched.length && (
        <p>
          <CheckCircle2 size={15} /> Совпали навыки · {score.skillsMatch.matched.join(', ')}
        </p>
      )}
      {!!score.skillsMatch.missing.length && (
        <p>
          <TriangleAlert size={15} /> Стоит уточнить · {score.skillsMatch.missing.join(', ')}
        </p>
      )}
    </Panel>
  );
};

export default ScoreOverview;

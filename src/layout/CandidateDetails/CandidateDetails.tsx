import { isFastApi } from '@/api/serviceApi/apiRouter';
import { type FC, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Application } from '@/types/applications';
import type { ApplicationScore } from '@/types/scoring';
import CandidateIdentity from '@/components/CandidateIdentity/CandidateIdentity';
import ApplicationStatusSelect from '@/components/ApplicationStatusSelect/ApplicationStatusSelect';
import CandidateAnswers from '@/components/CandidateAnswers/CandidateAnswers';
import ResumeViewCard from '@/components/ResumeViewCard/ResumeViewCard';
import ScoreOverview from '@/components/ScoreOverview/ScoreOverview';
import ScoreBadge from '@/components/ScoreBadge/ScoreBadge';
import Panel from '@/ui/Panel/Panel';
import Tabs from '@/ui/Tabs/Tabs';
import controls from '@/ui/shared/controls.module.css';
import layout from '@/ui/shared/layout.module.css';
import styles from './CandidateDetails.module.css';

interface CandidateDetailsProps {
  application: Application;
  score?: ApplicationScore;
  onBack: () => void;
}

export const CandidateDetails: FC<CandidateDetailsProps> = ({ application, score, onBack }) => {
  const [showAnswers, setShowAnswers] = useState(false);

  return (
    <>
      <button type="button" className={controls.link} onClick={onBack}>
        <ArrowLeft size={16} />К списку
      </button>
      <header className={layout.row}>
        <h2 className={styles.title}>
          <CandidateIdentity application={application} />
        </h2>
        <ApplicationStatusSelect application={application} />
      </header>
      <div className={layout.split}>
        <div className={layout.stack}>
          {score && (
            <Panel>
              <div className={layout.row}>
                <h3>Итоговая оценка</h3>
                <span>{score.verdict}</span>
              </div>
              <strong className={styles.total}>
                <ScoreBadge value={score.score / 10} /> / 10
              </strong>
              <progress aria-label="Итоговая оценка" value={score.score} max={100} />
            </Panel>
          )}
          {!isFastApi && (
            <Tabs>
              <button
                type="button"
                aria-pressed={!showAnswers}
                onClick={() => setShowAnswers(false)}
              >
                Обзор оценки
              </button>
              <button type="button" aria-pressed={showAnswers} onClick={() => setShowAnswers(true)}>
                Ответы кандидата
              </button>
            </Tabs>
          )}
          {showAnswers ? (
            <CandidateAnswers answers={application.answers} />
          ) : (
            <ScoreOverview score={score} />
          )}
        </div>
        <ResumeViewCard application={application} />
      </div>
    </>
  );
};

export default CandidateDetails;

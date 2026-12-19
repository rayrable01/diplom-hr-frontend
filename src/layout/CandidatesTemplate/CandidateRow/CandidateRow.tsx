import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import type { Application } from '@/types/applications';
import { criteria, type ApplicationScore } from '@/types/scoring';
import { stages } from '@/utils/hiring';
import ScoreBadge from '@/components/ScoreBadge/ScoreBadge';
import CandidateIdentity from '@/components/CandidateIdentity/CandidateIdentity';
import { ChevronRight } from 'lucide-react';
import controls from '@/ui/shared/controls.module.css';
import styles from './CandidateRow.module.css';

interface CandidateRowProps {
  application: Application;
  score?: ApplicationScore;
  position: number;
  scoringEnabled: boolean;
  onSelect: (id: number) => void;
}

export const CandidateRow: FC<CandidateRowProps> = ({
  application,
  score,
  position,
  scoringEnabled,
  onSelect,
}) => (
  <tr onClick={() => onSelect(application.id)}>
    <td>{position}</td>
    <td>
      <button type="button" className={controls.link}>
        <CandidateIdentity application={application} />
      </button>
    </td>
    {scoringEnabled &&
      !isFastApi &&
      criteria.map((criterion, index) => (
        <td key={criterion} className={styles.criterion}>
          <ScoreBadge value={score?.points?.[index]} />
        </td>
      ))}
    <td>
      <span className={controls.badge}>{stages[application.status]}</span>
    </td>
    {scoringEnabled && (
      <td>
        <ScoreBadge total value={score && score.score / 10} />
      </td>
    )}
    <td>
      <ChevronRight size={16} />
    </td>
  </tr>
);

export default CandidateRow;

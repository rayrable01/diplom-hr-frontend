import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import type { Application } from '@/types/applications';
import { criteria, type ApplicationScore } from '@/types/scoring';
import CandidateRow from '../CandidateRow/CandidateRow';
import styles from './CandidateTable.module.css';

interface CandidateTableProps {
  applications: Application[];
  scores: Map<number, ApplicationScore>;
  weights?: number[];
  onSelect: (id: number) => void;
}

export const CandidateTable: FC<CandidateTableProps> = ({
  applications,
  scores,
  weights,
  onSelect,
}) => (
  <div className={styles.sheet}>
    <table aria-label="Кандидаты">
      <thead>
        <tr>
          <th>№</th>
          <th>Кандидат</th>
          {weights &&
            !isFastApi &&
            criteria.map((criterion, index) => (
              <th key={criterion}>
                {criterion}
                <small>Вес {weights[index]}%</small>
              </th>
            ))}
          <th>Этап подбора</th>
          {weights && (
            <th>
              Итог<small>из 10</small>
            </th>
          )}
          <th aria-label="Открыть" />
        </tr>
      </thead>
      <tbody>
        {applications.map((application, index) => (
          <CandidateRow
            key={application.id}
            application={application}
            position={index + 1}
            scoringEnabled={!!weights}
            score={scores.get(application.id)}
            onSelect={onSelect}
          />
        ))}
      </tbody>
    </table>
  </div>
);

export default CandidateTable;

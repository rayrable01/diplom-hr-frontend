import { isFastApi } from '@/api/serviceApi/apiRouter';
import { useState, type FC } from 'react';
import { defaultWeights, SHORTLIST_THRESHOLD } from '@/types/scoring';
import type { VacancyResults } from '@/types/recruiter';
import type { CandidateFilters } from '@/types/applications';
import { getVisibleCandidates, isShortlisted } from '@/utils/candidates';
import { useCandidateSelection } from '@/hooks/useCandidateSelection';
import CandidateFilterBar from '@/components/CandidateFilterBar/CandidateFilterBar';
import ScoringActions from '@/components/ScoringActions/ScoringActions';
import CandidateDetails from '@/layout/CandidateDetails/CandidateDetails';
import CandidateTable from './CandidateTable/CandidateTable';
import layout from '@/ui/shared/layout.module.css';

interface CandidatesTemplateProps {
  title: string;
  results: VacancyResults;
  ranked?: boolean;
}

export const CandidatesTemplate: FC<CandidatesTemplateProps> = ({
  title,
  results,
  ranked = false,
}) => {
  const { vacancyId, applications, scores, scoringEnabled, isFetchingScores } = results;
  const [filters, setFilters] = useState<CandidateFilters>({
    search: '',
    status: '',
    shortlistOnly: false,
  });
  const { selectedId, openCandidate, returnToList } = useCandidateSelection();
  const scoresById = new Map(scores.map((score) => [score.applicationId, score]));
  const selected = applications.find((application) => application.id === selectedId);

  if (selected)
    return (
      <CandidateDetails
        application={selected}
        score={scoresById.get(selected.id)}
        onBack={returnToList}
      />
    );

  const visible = getVisibleCandidates(applications, scoresById, filters, ranked);
  const weights = scores[0]?.weights ?? defaultWeights;

  return (
    <>
      <header className={layout.row}>
        <h1>{title}</h1>
        {scoringEnabled && (
          <ScoringActions
            vacancyId={vacancyId}
            weights={weights}
            disabled={isFetchingScores}
            onRanked={() => setFilters((current) => ({ ...current, shortlistOnly: false }))}
          />
        )}
      </header>
      <CandidateFilterBar
        filters={filters}
        onChange={setFilters}
        total={applications.length}
        shortlistCount={scoringEnabled ? scores.filter(isShortlisted).length : undefined}
      />
      <CandidateTable
        applications={visible}
        scores={scoresById}
        weights={scoringEnabled ? weights : undefined}
        onSelect={openCandidate}
      />
      {!visible.length && <p>Совпадений нет</p>}
      {scoringEnabled && (
        <p>
          {isFastApi ? 'Оценка FastAPI.' : 'Демо-оценка по резюме и заполненности анкеты.'} В
          шорт-лист попадают кандидаты с баллом от{' '}
          {(SHORTLIST_THRESHOLD / 10).toLocaleString('ru-RU')}.
        </p>
      )}
    </>
  );
};

export default CandidatesTemplate;

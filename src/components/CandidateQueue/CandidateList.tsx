import { useState, useMemo, useDeferredValue } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { useVacancyQueue } from '@/hooks/useVacancyQueue';
import { useEvaluationTarget } from '@/hooks/useEvaluationTarget';
import { getPagination } from '@/utils/pagination';
import { filterQueue, prepareQueue } from '@/utils/evaluation';
import type { Vacancy } from '@/types/vacancies';
import type { Application } from '@/types/applications';
import type { QueueFilter } from '@/types/scoring';
import { CandidateCard } from '@/components/CandidateCard/CandidateCard';
import { RecruiterApplicationCard } from '@/components/RecruiterApplicationCard/RecruiterApplicationCard';
import { EvaluationDialog } from '@/components/EvaluationDialog/EvaluationDialog';
import { VacancyPagination } from '@/components/VacancyPagination/VacancyPagination';
import { Switches } from '@/ui/Workspace/Switches';
import ui from '@/ui/Workspace/Workspace.module.css';
import { QueueFilters } from './QueueFilters';
import { QueueSearch } from './QueueSearch';
import styles from './CandidateQueue.module.css';

const pageSize = 10;
const defaultFilters: QueueFilter = {
  search: '',
  stage: '',
  mode: 'all',
  order: 'date',
  months: '',
};

interface Props {
  vacancy: Vacancy;
  applications: Application[];
  view: 'incoming' | 'ranking';
  queueState: ReturnType<typeof useVacancyQueue>;
}

export const CandidateList = ({ vacancy, applications, view, queueState }: Props) => {
  const { ranking, count, enabled, running, unavailable, canStart, failed, retry } = queueState;

  const { evaluationTarget, openBatchEvaluation, openIndividualEvaluation, closeEvaluation } =
    useEvaluationTarget();

  const [filter, setFilter] = useState(() => ({
    ...defaultFilters,
    order: view === 'ranking' ? 'rank' : 'date',
  }));

  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number>();

  const deferredFilter = useDeferredValue(filter);

  const rows = useMemo(() => prepareQueue(applications, ranking), [applications, ranking]);

  const visibleRows = useMemo(
    () => filterQueue(rows, unavailable ? { ...deferredFilter, mode: 'all' } : deferredFilter),
    [rows, deferredFilter, unavailable],
  );

  const evaluatedCount = useMemo(
    () => rows.filter((row) => row.result?.batch || row.result?.individual).length,
    [rows],
  );

  const { currentPage, startIndex, endIndex } = getPagination(page, visibleRows.length, pageSize);
  const selectedRow = selectedId ? rows.find((row) => row.item.id === selectedId) : undefined;

  const candidate =
    typeof evaluationTarget === 'number'
      ? applications.find((application) => application.id === evaluationTarget)
      : undefined;

  const previousConditions = candidate
    ? (ranking?.results[candidate.id]?.individual?.conditions ?? ranking?.conditions)
    : ranking?.conditions;
  const showRankingHint =
    filter.order === 'rank' && !ranking?.conditions && !unavailable && !running;

  const updateFilters = (patch: Partial<QueueFilter>) => {
    setFilter((previous) => ({ ...previous, ...patch }));
    setPage(1);
  };

  const handleEvaluationConfirmed = () => {
    if (evaluationTarget === 'all') {
      updateFilters({ ...defaultFilters, order: 'rank' });
    } else {
      setSelectedId(evaluationTarget);
    }

    closeEvaluation();
  };

  return (
    <>
      <div className={ui.row}>
        <Switches
          value={unavailable ? 'all' : filter.mode}
          label="Оценка"
          options={
            unavailable
              ? [['all', 'Все отклики', applications.length]]
              : [
                  ['all', 'Все отклики', applications.length],
                  ['waiting', 'Без оценки', applications.length - evaluatedCount],
                  ['evaluated', 'Оценены', evaluatedCount],
                ]
          }
          onChange={(mode) => updateFilters({ mode })}
        />
        <button className={ui.primary} onClick={openBatchEvaluation} disabled={!canStart}>
          <SlidersHorizontal size={17} />
          Оценить все отклики
        </button>
      </div>

      <div className={styles.grid}>
        <QueueFilters
          filter={filter}
          change={updateFilters}
          reset={() => updateFilters(defaultFilters)}
        />
        <div className={ui.stack}>
          <QueueSearch filter={filter} onFilterChange={updateFilters} />
          {showRankingHint ? (
            <div className={ui.notice}>
              Чтобы увидеть места в рейтинге, оцените все отклики. Пока они показаны по поступлению.
            </div>
          ) : null}
          <span className={ui.muted}>
            Найдено {visibleRows.length} из {applications.length}
          </span>
          {!visibleRows.length ? (
            <div className={ui.empty}>
              {applications.length
                ? 'По заданным условиям ничего не найдено'
                : 'На вакансию пока нет откликов'}
            </div>
          ) : null}
          {visibleRows.slice(startIndex, endIndex).map(({ item, result }) => (
            <RecruiterApplicationCard
              key={item.id}
              item={item}
              results={result}
              unavailable={unavailable}
              open={() => setSelectedId(item.id)}
              evaluate={canStart ? () => openIndividualEvaluation(item.id) : undefined}
            />
          ))}
          <VacancyPagination
            page={currentPage}
            total={visibleRows.length}
            size={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>

      {evaluationTarget !== undefined && enabled ? (
        <EvaluationDialog
          key={evaluationTarget}
          retry={failed ? retry : undefined}
          vacancy={vacancy}
          candidate={candidate}
          count={count}
          blocked={!canStart || (evaluationTarget !== 'all' && !candidate)}
          prior={previousConditions}
          close={closeEvaluation}
          confirmed={handleEvaluationConfirmed}
        />
      ) : null}
      {selectedRow ? (
        <CandidateCard
          key={selectedRow.item.id}
          isOpen={evaluationTarget === undefined || !enabled}
          item={selectedRow.item}
          results={selectedRow.result}
          unavailable={unavailable}
          close={() => setSelectedId(undefined)}
          evaluate={canStart ? () => openIndividualEvaluation(selectedRow.item.id) : undefined}
        />
      ) : null}
    </>
  );
};
